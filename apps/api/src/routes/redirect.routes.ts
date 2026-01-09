import { Router } from "express";

const router = Router();

router.get("/r/:shortCode", (req, res) => {
  res.redirect("https://example.com");
});

export default router;
