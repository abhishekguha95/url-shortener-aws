import { Router } from "express";
import authRoutes from "./auth.routes";
import urlRoutes from "./url.routes";
import redirectRoutes from "./redirect.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/urls", urlRoutes);
router.use("/", redirectRoutes);

export default router;
