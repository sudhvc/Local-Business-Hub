import { Router } from "express";
import { db } from "@workspace/db";
import { galleryTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import {
  ListGalleryQueryParams,
  CreateGalleryItemBody,
  DeleteGalleryItemParams,
} from "@workspace/api-zod";

const router = Router();

// GET /gallery
router.get("/", async (req, res) => {
  try {
    const parsed = ListGalleryQueryParams.safeParse(req.query);
    const { category } = parsed.success ? parsed.data : {};
    const items = await db
      .select()
      .from(galleryTable)
      .where(category ? eq(galleryTable.category, category) : undefined)
      .orderBy(asc(galleryTable.sortOrder), asc(galleryTable.createdAt));
    res.json(items.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch gallery" });
  }
});

// POST /gallery
router.post("/", async (req, res) => {
  try {
    const parsed = CreateGalleryItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [item] = await db.insert(galleryTable).values(parsed.data).returning();
    res.status(201).json({ ...item, createdAt: item.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to add gallery item" });
  }
});

// DELETE /gallery/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteGalleryItemParams.parse({ id: Number(req.params.id) });
    await db.delete(galleryTable).where(eq(galleryTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete gallery item" });
  }
});

export default router;
