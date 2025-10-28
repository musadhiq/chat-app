import express from "express";
import { getChatHistory, getUsers } from "../controllers/chat.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/history/:id", requireAuth, getChatHistory);
router.get("/users", requireAuth, getUsers);

export default router;
