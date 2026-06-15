import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router = Router();

async function getOrCreateSettings() {
  const [existing] = await db.select().from(settingsTable).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(settingsTable).values({
    shopName: "Mithas Sweet House",
    heroTitle: "Taste the Tradition",
    heroSubtitle: "Authentic Indian sweets crafted with love and the finest ingredients",
    shopAddress: "123 Sweet Lane, Mumbai, Maharashtra 400001",
    shopPhone: "+91 98765 43210",
    shopEmail: "hello@mithassweethouse.com",
    whatsappNumber: "919876543210",
    openingHours: "Mon–Sun: 9:00 AM – 9:00 PM",
    mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3773.3!2d72.8!3d18.9!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sMithas%20Sweet%20House!5e0!3m2!1sen!2sin!4v1000000000000!5m2!1sen!2sin",
    aboutText: "Founded in 1985, Mithas Sweet House has been crafting traditional Indian sweets for three generations. Our recipes are heirlooms, passed down with love and perfected over decades.",
    instagramUrl: "https://instagram.com/mithassweethouse",
    facebookUrl: "https://facebook.com/mithassweethouse",
  }).returning();
  return created;
}

// GET /settings
router.get("/", async (_req, res) => {
  try {
    const settings = await getOrCreateSettings();
    const { createdAt: _ca, updatedAt: _ua, ...rest } = settings;
    res.json(rest);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

// PATCH /settings
router.patch("/", async (req, res) => {
  try {
    const parsed = UpdateSettingsBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const settings = await getOrCreateSettings();
    const [updated] = await db
      .update(settingsTable)
      .set(parsed.data)
      .where(eq(settingsTable.id, settings.id))
      .returning();
    const { createdAt: _ca, updatedAt: _ua, ...rest } = updated;
    res.json(rest);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

export default router;
