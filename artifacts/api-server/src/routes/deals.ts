import { Router } from "express";
import { requireAuth, clerkClient } from "@clerk/express";
import { db } from "@workspace/db";
import { dealsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import {
  GetDealsParams,
  CreateDealBody,
  UpdateDealBody,
  DeleteDealParams,
  UpdateDealParams,
} from "@workspace/api-zod";

const router = Router();

function rowToApi(row: typeof dealsTable.$inferSelect) {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    stage: row.stage,
    value: Number(row.value),
    temperature: row.temperature,
    participants: row.participants,
    tag: row.tag ?? null,
    notes: row.notes ?? null,
    position: row.position,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

router.get("/deals", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db
      .select()
      .from(dealsTable)
      .where(eq(dealsTable.userId, userId))
      .orderBy(dealsTable.position);
    res.json(rows.map(rowToApi));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch deals" });
  }
});

router.post("/deals", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body as CreateDealBody;
    const [row] = await db
      .insert(dealsTable)
      .values({
        userId,
        title: body.title,
        stage: body.stage ?? "Oportunidade",
        value: String(body.value ?? 0),
        temperature: body.temperature ?? "frio",
        participants: body.participants ?? 1,
        tag: body.tag ?? null,
        notes: body.notes ?? null,
        position: body.position ?? 0,
      })
      .returning();
    res.status(201).json(rowToApi(row));
  } catch (err) {
    res.status(500).json({ error: "Failed to create deal" });
  }
});

router.patch("/deals/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const body = req.body as UpdateDealBody;

    const updateData: Partial<typeof dealsTable.$inferInsert> = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.stage !== undefined) updateData.stage = body.stage;
    if (body.value !== undefined) updateData.value = String(body.value);
    if (body.temperature !== undefined) updateData.temperature = body.temperature;
    if (body.participants !== undefined) updateData.participants = body.participants;
    if (body.tag !== undefined) updateData.tag = body.tag;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.position !== undefined) updateData.position = body.position;

    const [row] = await db
      .update(dealsTable)
      .set(updateData)
      .where(and(eq(dealsTable.id, id), eq(dealsTable.userId, userId)))
      .returning();

    if (!row) {
      res.status(404).json({ error: "Deal not found" });
      return;
    }
    res.json(rowToApi(row));
  } catch (err) {
    res.status(500).json({ error: "Failed to update deal" });
  }
});

router.delete("/deals/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db
      .delete(dealsTable)
      .where(and(eq(dealsTable.id, id), eq(dealsTable.userId, userId)))
      .returning();
    if (!deleted.length) {
      res.status(404).json({ error: "Deal not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to delete deal" });
  }
});

export default router;
