import { Router } from "express";
import { requireAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { ordersTable, menuItemsTable, reviewsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

// GET /admin/dashboard
router.get("/dashboard", requireAuth(), async (req, res) => {
  try {
    const [orders, menuItems, reviews, users] = await Promise.all([
      db.select().from(ordersTable),
      db.select().from(menuItemsTable),
      db.select().from(reviewsTable),
      db.select().from(usersTable),
    ]);

    const recentOrders = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt))
      .limit(5);

    const dashboard = {
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.status === "pending").length,
      totalCustomers: users.filter((u) => u.role === "customer").length,
      totalMenuItems: menuItems.length,
      totalReviews: reviews.length,
      pendingReviews: reviews.filter((r) => !r.approved).length,
      estimatedRevenue: orders
        .filter((o) => o.status === "delivered")
        .reduce((sum, o) => sum + Number(o.total), 0),
      recentOrders: recentOrders.map((o) => ({
        ...o,
        total: Number(o.total),
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      })),
    };
    res.json(dashboard);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch dashboard" });
  }
});

export default router;
