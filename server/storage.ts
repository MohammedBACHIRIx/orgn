import { db } from "./db";
import { sites, messages, conversations, type Site, type InsertSite, type Message, type InsertMessage } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import * as schema from "@shared/schema";

export interface IStorage {
  // Sites
  getAllSites(): Promise<Site[]>;
  getSite(id: number): Promise<Site | undefined>;
  createSite(site: InsertSite): Promise<Site>;
  updateSite(id: number, updates: Partial<Site>): Promise<Site>;
  deleteSite(id: number): Promise<void>;
  
  // Chat
  getChatHistory(): Promise<Message[]>;
  createChatMessage(message: InsertMessage): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  // Sites
  async getAllSites(): Promise<Site[]> {
    return await db.select().from(sites).orderBy(desc(sites.createdAt));
  }

  async getSite(id: number): Promise<Site | undefined> {
    const [site] = await db.select().from(sites).where(eq(sites.id, id));
    return site;
  }

  async createSite(site: InsertSite): Promise<Site> {
    const [newSite] = await db.insert(sites).values(site).returning();
    return newSite;
  }

  async updateSite(id: number, updates: Partial<Site>): Promise<Site> {
    const [updated] = await db.update(sites).set(updates).where(eq(sites.id, id)).returning();
    return updated;
  }

  async deleteSite(id: number): Promise<void> {
    await db.delete(sites).where(eq(sites.id, id));
  }

  // Chat
  async getChatHistory(): Promise<Message[]> {
    // Return messages from the default conversation (id=1)
    return await db.select().from(messages).where(eq(messages.conversationId, 1)).orderBy(messages.createdAt);
  }

  async createChatMessage(message: InsertMessage): Promise<Message> {
    // Ensure conversation exists
    let conversationId = message.conversationId;
    if (!conversationId) {
        // Try to get default conversation
        const [conv] = await db.select().from(schema.conversations).where(eq(schema.conversations.id, 1));
        if (!conv) {
             const [newConv] = await db.insert(schema.conversations).values({ title: "General" }).returning();
             conversationId = newConv.id;
        } else {
            conversationId = conv.id;
        }
    }
    
    const [newMessage] = await db.insert(messages).values({ ...message, conversationId }).returning();
    return newMessage;
  }
}

export const storage = new DatabaseStorage();
