import { Router } from "express";
import { prisma } from "../lib/prisma";
import { sendAnalyticsEvent } from "../lib/sqs";

const router = Router();

router.get("/r/:shortCode", async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await prisma.url.findUnique({ where: { shortCode } });
    if (!url) {
      return res.status(404).send("Not found");
    }

    await sendAnalyticsEvent({
      urlId: url.id,
      timestamp: new Date().toISOString(),
      userAgent: req.headers["user-agent"],
      ip: req.ip,
      referer: req.headers.referer,
    });

    res.redirect(url.originalUrl);
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal server error");
  }
});

export default router;
