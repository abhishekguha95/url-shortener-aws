import { Router } from "express";

const router = Router();

router.post("/register", (_, res) => {
  res.json({ message: "register placeholder" });
});

router.post("/login", (_, res) => {
  res.json({ message: "login placeholder" });
});

export default router;
