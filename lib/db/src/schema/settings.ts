import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userSettingsTable = pgTable("user_settings", {
  userId: text("user_id").primaryKey(),
  emailAlerts: boolean("email_alerts").notNull().default(true),
  threatAlerts: boolean("threat_alerts").notNull().default(true),
  weeklyReport: boolean("weekly_report").notNull().default(false),
  autoScan: boolean("auto_scan").notNull().default(false),
  theme: text("theme").notNull().default("dark"),
  notificationFrequency: text("notification_frequency").notNull().default("realtime"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSettingsSchema = createInsertSchema(userSettingsTable).omit({ updatedAt: true });

export type UserSettings = typeof userSettingsTable.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
