import axios from "axios";
import * as cheerio from "cheerio";
import { storage } from "../storage";
import { batchProcess } from "../replit_integrations/batch";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function scrapeAndEnrichSite(siteId: number, url: string) {
  try {
    console.log(`[Scraper] Starting for ${url}`);
    
    // 1. Fetch HTML
    const { data: html } = await axios.get(url, {
      timeout: 10000,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SiteIntelligenceBot/1.0)" }
    });
    
    const $ = cheerio.load(html);
    const title = $("title").text().trim() || url;
    const metaDescription = $('meta[name="description"]').attr("content")?.trim() || 
                            $('meta[property="og:description"]').attr("content")?.trim() || "";
    
    // Extract Favicon (naive)
    let favicon = $('link[rel="icon"]').attr("href") || $('link[rel="shortcut icon"]').attr("href") || "/favicon.ico";
    if (favicon && !favicon.startsWith("http")) {
      const u = new URL(url);
      favicon = `${u.protocol}//${u.host}${favicon.startsWith("/") ? "" : "/"}${favicon}`;
    }

    // Social Links
    const socialLinks: Record<string, string> = {};
    $('a[href]').each((_, el) => {
      const href = $(el).attr("href");
      if (!href) return;
      if (href.includes("twitter.com") || href.includes("x.com")) socialLinks.twitter = href;
      if (href.includes("linkedin.com")) socialLinks.linkedin = href;
      if (href.includes("facebook.com")) socialLinks.facebook = href;
      if (href.includes("github.com")) socialLinks.github = href;
    });

    // 2. AI Classification
    let category = "Uncategorized";
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo", // Using gpt-3.5-turbo as gpt-5.1 doesn't exist
        messages: [{
          role: "user",
          content: `Analyze this website based on its title and description.
          Title: ${title}
          Description: ${metaDescription}
          
          Return a JSON object with a single key "category".
          Categories: E-commerce, SaaS, Blog, Corporate, Portfolio, News, Other.
          Example: {"category": "SaaS"}`
        }],
        response_format: { type: "json_object" }
      });
      const aiRes = JSON.parse(response.choices[0].message.content || "{}");
      category = aiRes.category || "Uncategorized";
    } catch (e) {
      console.error(`[Scraper] AI Error: ${e}`);
    }

    // 3. Update DB
    await storage.updateSite(siteId, {
      name: title,
      description: metaDescription,
      category,
      favicon,
      socialLinks,
      status: "completed",
      metaRaw: { title, metaDescription }
    });
    console.log(`[Scraper] Completed for ${url}`);

  } catch (error) {
    console.error(`[Scraper] Failed for ${url}:`, error);
    await storage.updateSite(siteId, { status: "failed" });
  }
}

export async function processSiteBatch(sites: { id: number, url: string }[]) {
  // Use batchProcess from integration
  await batchProcess(
    sites,
    async (site) => {
      await storage.updateSite(site.id, { status: "processing" });
      await scrapeAndEnrichSite(site.id, site.url);
    },
    { concurrency: 2 } // Process 2 sites at a time
  );
}
