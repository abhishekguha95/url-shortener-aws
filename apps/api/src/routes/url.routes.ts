import { Router } from "express";

const router = Router();

router.post("/", (_, res) => {
  res.json({ message: "create short url placeholder" });
});

router.get("/", (_, res) => {
  res.json({ message: "list urls placeholder" });
});

export default router;
