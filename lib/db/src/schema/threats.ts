import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const threatsTable = pgTable("threats", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  severity: text("severity").notNull(),
  description: text("description").notNull(),
  ioc: text("ioc"),
  affectedRegions: jsonb("affected_regions").$type<string[]>().default([]),
  tags: jsonb("tags").$type<string[]>().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertThreatSchema = createInsertSchema(threatsTable).omit({ createdAt: true });

export type Threat = typeof threatsTable.$inferSelect;
export type InsertThreat = z.infer<typeof insertThreatSchema>;
