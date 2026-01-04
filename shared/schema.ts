import { pgTable, text, serial, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sites = pgTable("sites", {
  id: serial("id").primaryKey(),
  url: text("url").notNull().unique(),
  name: text("name"),
  description: text("description"),
  category: text("category"),
  socialLinks: jsonb("social_links").$type<Record<string, string>>(),
  favicon: text("favicon"),
  status: text("status", { enum: ["pending", "processing", "completed", "failed"] }).default("pending").notNull(),
  metaRaw: jsonb("meta_raw"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSiteSchema = createInsertSchema(sites).omit({ 
  id: true, 
  createdAt: true,
  status: true, // managed by system
  metaRaw: true
});

export type Site = typeof sites.$inferSelect;
export type InsertSite = z.infer<typeof insertSiteSchema>;

export * from "./models/chat";
