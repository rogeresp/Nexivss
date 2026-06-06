import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { opportunitiesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

function rowToApi(row: typeof opportunitiesTable.$inferSelect) {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    type: row.type,
    score: row.score,
    potential: Number(row.potential),
    parties: row.parties ?? [],
    summary: row.summary,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/opportunities", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const rows = await db.select().from(opportunitiesTable).where(eq(opportunitiesTable.userId, userId)).orderBy(opportunitiesTable.score);
    res.json(rows.map(rowToApi));
  } catch {
    res.status(500).json({ error: "Failed to fetch opportunities" });
  }
});

router.post("/opportunities", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const body = req.body;
    const [row] = await db.insert(opportunitiesTable).values({
      userId,
      title: body.title,
      type: body.type ?? "Match",
      score: body.score ?? 0,
      potential: String(body.potential ?? 0),
      parties: body.parties ?? [],
      summary: body.summary ?? "",
    }).returning();
    res.status(201).json(rowToApi(row));
  } catch {
    res.status(500).json({ error: "Failed to create opportunity" });
  }
});

router.delete("/opportunities/:id", requireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId!;
    const { id } = req.params;
    const deleted = await db.delete(opportunitiesTable).where(and(eq(opportunitiesTable.id, id), eq(opportunitiesTable.userId, userId))).returning();
    if (!deleted.length) { res.status(404).json({ error: "Opportunity not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete opportunity" });
  }
});

export default router;
