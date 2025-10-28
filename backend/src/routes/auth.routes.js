import express from "express";
import { login, validate } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();
router.post("/login", login);
router.get("/validate", requireAuth, validate);

export default router;
