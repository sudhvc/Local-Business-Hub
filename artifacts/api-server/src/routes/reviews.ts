import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { reviewsTable } from "@workspace/db";
import { eq, and, type SQL } from "drizzle-orm";
import {
  ListReviewsQueryParams,
  CreateReviewBody,
  UpdateReviewBody,
  UpdateReviewParams,
  DeleteReviewParams,
} from "@workspace/api-zod";

const router = Router();

// GET /reviews
router.get("/", async (req, res) => {
  try {
    const parsed = ListReviewsQueryParams.safeParse(req.query);
    const { approved } = parsed.success ? parsed.data : {};
    const conditions: SQL[] = [];
    if (approved !== undefined) conditions.push(eq(reviewsTable.approved, approved));
    const reviews = await db
      .select()
      .from(reviewsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(reviewsTable.createdAt);
    res.json(reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// POST /reviews
router.post("/", async (req, res) => {
  try {
    const parsed = CreateReviewBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const auth = getAuth(req);
    const [review] = await db.insert(reviewsTable).values({
      customerId: auth?.userId ?? null,
      reviewerName: parsed.data.reviewerName,
      rating: parsed.data.rating,
      message: parsed.data.message,
      approved: false,
    }).returning();
    res.status(201).json({ ...review, createdAt: review.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to submit review" });
  }
});

// PATCH /reviews/:id
router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateReviewParams.parse({ id: Number(req.params.id) });
    const parsed = UpdateReviewBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [review] = await db
      .update(reviewsTable)
      .set(parsed.data)
      .where(eq(reviewsTable.id, id))
      .returning();
    if (!review) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({ ...review, createdAt: review.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update review" });
  }
});

// DELETE /reviews/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteReviewParams.parse({ id: Number(req.params.id) });
    await db.delete(reviewsTable).where(eq(reviewsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete review" });
  }
});

export default router;
