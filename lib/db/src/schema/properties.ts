import { pgTable, text, integer, numeric, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ownersTable } from "./owners";

export const propertiesTable = pgTable("properties", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull().default("Apartamento"),
  price: numeric("price", { precision: 15, scale: 2 }).notNull().default("0"),
  city: text("city").notNull().default(""),
  state: text("state").notNull().default(""),
  bedrooms: integer("bedrooms"),
  area: numeric("area", { precision: 10, scale: 2 }).notNull().default("0"),
  ownerId: uuid("owner_id").references(() => ownersTable.id, { onDelete: "set null" }),
  status: text("status").notNull().default("Disponível"),
  visibility: text("visibility").notNull().default("Privado"),
  image: text("image"),
  highlights: text("highlights").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({ id: true, createdAt: true });
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type DbProperty = typeof propertiesTable.$inferSelect;
