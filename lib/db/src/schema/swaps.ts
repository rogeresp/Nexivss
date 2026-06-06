import { pgTable, text, numeric, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { propertiesTable } from "./properties";

export const swapsTable = pgTable("swaps", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  type: text("type").notNull().default("Imóvel"),
  title: text("title").notNull(),
  value: numeric("value", { precision: 15, scale: 2 }).notNull().default("0"),
  city: text("city").notNull().default(""),
  accepts: text("accepts").notNull().default(""),
  description: text("description").notNull().default(""),
  propertyId: uuid("property_id").references(() => propertiesTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSwapSchema = createInsertSchema(swapsTable).omit({ id: true, createdAt: true });
export type InsertSwap = z.infer<typeof insertSwapSchema>;
export type DbSwap = typeof swapsTable.$inferSelect;
