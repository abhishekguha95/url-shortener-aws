import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { generateShortCode } from "../lib/shortCode";

const router = Router();

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { originalUrl } = req.body;
  const userId = req.user.userId;

  try {
    const url = await prisma.url.create({
      data: {
        originalUrl,
        shortCode: generateShortCode(),
        userId,
      },
    });

    res.json(url);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const userId = req.user.userId;

  try {
    const urls = await prisma.url.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    res.json(urls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
