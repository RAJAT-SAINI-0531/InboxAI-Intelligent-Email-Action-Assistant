// server/routes/triage.js
import { Router } from "express";
import { summarize, suggestActions } from "../lib/heuristics.js";

const router = Router();

router.post("/", (req, res) => {
  const { email } = req.body || {};
  if (!email || email.length < 10) {
    return res.status(400).json({ error: "email too short" });
  }
  const tldr = summarize(email);
  const actions = suggestActions(email);
  res.json({ tldr, actions });
});

export default router;
