import { pgTable, text, integer, numeric, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { clientsTable } from "./clients";
import { propertiesTable } from "./properties";

export const dealsTable = pgTable("deals", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  title: text("title").notNull().default("Novo Negócio"),
  stage: text("stage").notNull().default("Oportunidade"),
  value: numeric("value", { precision: 15, scale: 2 }).notNull().default("0"),
  temperature: text("temperature").notNull().default("frio"),
  participants: integer("participants").notNull().default(1),
  tag: text("tag"),
  notes: text("notes"),
  position: integer("position").notNull().default(0),
  clientId: uuid("client_id").references(() => clientsTable.id, { onDelete: "set null" }),
  propertyId: uuid("property_id").references(() => propertiesTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDealSchema = createInsertSchema(dealsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDeal = z.infer<typeof insertDealSchema>;
export type DbDeal = typeof dealsTable.$inferSelect;
