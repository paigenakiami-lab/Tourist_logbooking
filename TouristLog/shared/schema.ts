import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tourists = pgTable("tourists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  controlNumber: text("control_number").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertTouristSchema = createInsertSchema(tourists).pick({
  name: true,
  phone: true,
  email: true,
}).extend({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits").max(15, "Phone number too long"),
  email: z.string().email("Please enter a valid email address"),
});

export type InsertTourist = z.infer<typeof insertTouristSchema>;
export type Tourist = typeof tourists.$inferSelect;

// Admin settings interface
export interface AdminSettings {
  password: string;
}
