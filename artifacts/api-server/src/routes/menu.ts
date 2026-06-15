import { Router } from "express";
import { db } from "@workspace/db";
import { menuItemsTable } from "@workspace/db";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import {
  ListMenuItemsQueryParams,
  CreateMenuItemBody,
  UpdateMenuItemBody,
  GetMenuItemParams,
  UpdateMenuItemParams,
  DeleteMenuItemParams,
} from "@workspace/api-zod";

const router = Router();

// GET /menu/categories — before /:id
router.get("/categories", async (_req, res) => {
  try {
    const items = await db.selectDistinct({ category: menuItemsTable.category }).from(menuItemsTable);
    res.json(items.map((i) => i.category));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// GET /menu/bestsellers — before /:id
router.get("/bestsellers", async (_req, res) => {
  try {
    const items = await db.select().from(menuItemsTable).where(eq(menuItemsTable.isBestseller, true));
    res.json(items.map((i) => ({ ...i, price: Number(i.price), createdAt: i.createdAt.toISOString() })));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch bestsellers" });
  }
});

// GET /menu
router.get("/", async (req, res) => {
  try {
    const parsed = ListMenuItemsQueryParams.safeParse(req.query);
    const { category, search, featured } = parsed.success ? parsed.data : {};
    const conditions: SQL[] = [];
    if (category) conditions.push(eq(menuItemsTable.category, category));
    if (search) conditions.push(ilike(menuItemsTable.name, `%${search}%`));
    if (featured === true) conditions.push(eq(menuItemsTable.isFeatured, true));
    const items = await db
      .select()
      .from(menuItemsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(menuItemsTable.createdAt);
    res.json(
      items.map((i) => ({
        ...i,
        price: Number(i.price),
        createdAt: i.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch menu items" });
  }
});

// POST /menu
router.post("/", async (req, res) => {
  try {
    const parsed = CreateMenuItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [item] = await db.insert(menuItemsTable).values({
      ...parsed.data,
      price: String(parsed.data.price),
    }).returning();
    res.status(201).json({ ...item, price: Number(item.price), createdAt: item.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create menu item" });
  }
});

// GET /menu/:id
router.get("/:id", async (req, res) => {
  try {
    const { id } = GetMenuItemParams.parse({ id: Number(req.params.id) });
    const [item] = await db.select().from(menuItemsTable).where(eq(menuItemsTable.id, id));
    if (!item) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({ ...item, price: Number(item.price), createdAt: item.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch menu item" });
  }
});

// PATCH /menu/:id
router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateMenuItemParams.parse({ id: Number(req.params.id) });
    const parsed = UpdateMenuItemBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.price !== undefined) updateData.price = String(parsed.data.price);
    const [item] = await db.update(menuItemsTable).set(updateData).where(eq(menuItemsTable.id, id)).returning();
    if (!item) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({ ...item, price: Number(item.price), createdAt: item.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update menu item" });
  }
});

// DELETE /menu/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteMenuItemParams.parse({ id: Number(req.params.id) });
    await db.delete(menuItemsTable).where(eq(menuItemsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete menu item" });
  }
});

export default router;
