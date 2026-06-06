import { pgTable, text, integer, numeric, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { clientsTable } from "./clients";
import { propertiesTable } from "./properties";

export const opportunitiesTable = pgTable("opportunities", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  type: text("type").notNull().default("Match"),
  score: integer("score").notNull().default(0),
  potential: numeric("potential", { precision: 15, scale: 2 }).notNull().default("0"),
  parties: text("parties").array().notNull().default([]),
  summary: text("summary").notNull().default(""),
  clientId: uuid("client_id").references(() => clientsTable.id, { onDelete: "set null" }),
  propertyId: uuid("property_id").references(() => propertiesTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOpportunitySchema = createInsertSchema(opportunitiesTable).omit({ id: true, createdAt: true });
export type InsertOpportunity = z.infer<typeof insertOpportunitySchema>;
export type DbOpportunity = typeof opportunitiesTable.$inferSelect;
