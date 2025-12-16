// server/routes/actions.js
import { Router } from "express";
import crypto from "crypto";

const router = Router();

//in-memory log (resets when server restarts)
const MEMORY_LOGS = [];

// POST /api/actions/accept
router.post("/accept", (req, res) => {
  const { email, actionType, payload, reason, confidence } = req.body || {};
  if (!email || !actionType) {
    return res.status(400).json({ error: "bad input: email and actionType required" });
  }
  const emailHash = crypto.createHash("sha256").update(String(email)).digest("hex");
  MEMORY_LOGS.push({
    emailHash,
    actionType,
    accepted: true,
    payload: payload || null,
    reason: reason || "",
    confidence: Number(confidence ?? 0),
    createdAt: new Date().toISOString()
  });
  return res.json({ ok: true });
});

// GET /api/actions/logs  (show last 10)
router.get("/logs", (req, res) => {
  const last10 = MEMORY_LOGS.slice(-10).reverse();
  res.json({ count: MEMORY_LOGS.length, logs: last10 });
});

export default router;
