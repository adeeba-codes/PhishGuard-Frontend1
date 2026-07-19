import { pgTable, text, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const urlScansTable = pgTable("url_scans", {
  id: text("id").primaryKey(),
  url: text("url").notNull(),
  userId: text("user_id"),
  threat: text("threat").notNull().default("unknown"),
  score: real("score").notNull().default(0),
  status: text("status").notNull().default("completed"),
  categories: jsonb("categories").$type<string[]>().default([]),
  details: text("details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const emailScansTable = pgTable("email_scans", {
  id: text("id").primaryKey(),
  subject: text("subject").notNull(),
  sender: text("sender"),
  userId: text("user_id"),
  threat: text("threat").notNull().default("unknown"),
  score: real("score").notNull().default(0),
  status: text("status").notNull().default("completed"),
  indicators: jsonb("indicators").$type<string[]>().default([]),
  details: text("details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUrlScanSchema = createInsertSchema(urlScansTable).omit({ createdAt: true });
export const insertEmailScanSchema = createInsertSchema(emailScansTable).omit({ createdAt: true });

export type UrlScan = typeof urlScansTable.$inferSelect;
export type EmailScan = typeof emailScansTable.$inferSelect;
export type InsertUrlScan = z.infer<typeof insertUrlScanSchema>;
export type InsertEmailScan = z.infer<typeof insertEmailScanSchema>;
