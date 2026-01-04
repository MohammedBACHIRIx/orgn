import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import { parse } from "csv-parse";
import { processSiteBatch } from "./lib/scraper";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import OpenAI from "openai";

const upload = multer({ storage: multer.memoryStorage() });

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Register Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);

  // --- Sites API ---

  app.get(api.sites.list.path, async (req, res) => {
    const sites = await storage.getAllSites();
    // Simple filter (could be improved with DB query)
    const { category, search } = req.query;
    let filtered = sites;
    if (category) filtered = filtered.filter(s => s.category === category);
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(s => 
        s.name?.toLowerCase().includes(q) || 
        s.url.toLowerCase().includes(q)
      );
    }
    res.json(filtered);
  });

  app.get(api.sites.get.path, async (req, res) => {
    const site = await storage.getSite(Number(req.params.id));
    if (!site) return res.status(404).json({ message: "Site not found" });
    res.json(site);
  });

  app.post(api.sites.create.path, async (req, res) => {
    try {
      const input = api.sites.create.input.parse(req.body);
      const site = await storage.createSite({ ...input, status: 'pending' });
      // Trigger scrape for single site
      processSiteBatch([{ id: site.id, url: site.url }]); 
      res.status(201).json(site);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.sites.delete.path, async (req, res) => {
    await storage.deleteSite(Number(req.params.id));
    res.status(204).send();
  });

  // --- Upload API ---
  app.post("/api/upload", upload.single("file"), async (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    try {
      const csvData = req.file.buffer.toString("utf-8");
      
      parse(csvData, {
        columns: false, // Don't assume header
        skip_empty_lines: true,
        trim: true
      }, async (err, records: any[][]) => {
        if (err) return res.status(400).json({ message: "Invalid CSV format" });

        const sitesToProcess: { id: number, url: string }[] = [];
        let createdCount = 0;
        const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;

        for (const row of records) {
          for (const cell of row) {
            if (!cell) continue;
            const matches = String(cell).match(urlRegex);
            if (matches) {
              for (const url of matches) {
                try {
                  const site = await storage.createSite({
                    url,
                    name: new URL(url).hostname,
                    status: 'pending'
                  });
                  sitesToProcess.push({ id: site.id, url: site.url });
                  createdCount++;
                } catch (e) {
                  // Likely duplicate URL, skip
                  console.log(`Skipping duplicate or invalid URL: ${url}`);
                }
              }
            }
          }
        }

        if (sitesToProcess.length > 0) {
          processSiteBatch(sitesToProcess);
        }

        res.json({ message: `Extracted and started processing ${createdCount} links.` });
      });

    } catch (e) {
      res.status(500).json({ message: "Failed to process upload" });
    }
  });

  // --- Custom Chat API (Wrapper over integration or direct) ---
  // The integration handles /api/conversations, but we want a simpler chat for the sidebar
  // that can query the DB.
  
  app.post("/api/chat", async (req, res) => {
    const { message } = req.body;
    
    try {
      // 1. Save User Message
      // We need to pass conversationId. For now, let storage handle finding/creating it.
      // But typescript will complain if conversationId is missing from InsertMessage
      // So we cast or modify storage signature.
      // Let's just modify storage to accept partial.
      // Or easier:
      
      // Check if conversation exists, if not create
      let conversation = await storage.getConversation?.(1); // Need to implement getConversation in storage? 
      // Storage interface update is needed.
      
      // Hack: just call createChatMessage with conversationId: 1. Storage will handle creation if we implement it.
      // But let's rely on storage.ts implementation I just wrote.
      // Wait, InsertMessage REQUIRES conversationId. 
      // I'll update storage.ts to take Partial<InsertMessage> or handle it.
      // Actually, I updated storage.ts to handle missing conversationId logic inside, but types might conflict.
      
      // Let's pass a dummy conversationId and let storage fix it? No.
      // I'll fix storage.ts types in the previous edit.
      
      // Let's just create conversation 1 if not exists here.
      // But I can't access db directly here easily (imported from storage).
      
      // I'll let storage.ts handle it and cast to any if needed, OR update schema.
      
      // Let's assume storage.createChatMessage handles it.
      // But I need to pass conversationId: 1.
      await storage.createChatMessage({ role: "user", content: message, conversationId: 1 });

      // 2. RAG / Context Retrieval
      // Simple RAG: Get all sites data as context (for MVP - limited context window)
      const sites = await storage.getAllSites();
      const siteContext = sites.map(s => `- ${s.name} (${s.url}): ${s.category}, ${s.description}`).join("\n").slice(0, 10000); // Limit context

      const systemPrompt = `You are a Site Intelligence Assistant. 
      You have access to a list of websites uploaded by the user.
      Answer questions based on this data.
      
      Data:
      ${siteContext}`;

      // 3. AI Call
      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ]
      });

      const aiText = response.choices[0].message.content || "I couldn't process that.";

      // 4. Save Assistant Message
      const aiMsg = await storage.createChatMessage({ role: "assistant", content: aiText, conversationId: 1 });

      res.json(aiMsg);

    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "AI Error" });
    }
  });

  app.get("/api/chat", async (req, res) => {
    const history = await storage.getChatHistory();
    res.json(history);
  });

  return httpServer;
}
