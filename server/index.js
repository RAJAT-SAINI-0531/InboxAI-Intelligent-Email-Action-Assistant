import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import triageRouter from "./routes/triage.js";
import actionsRouter from "./routes/actions.js";
import mongoose from "mongoose";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/api/triage", triageRouter);
app.use("/api/actions", actionsRouter);


const MONGO = process.env.MONGO_URI;
if (MONGO) {
  mongoose
    .connect(MONGO)
    .then(() => {
      console.log("✅ MongoDB connected");
      console.log("Connected DB name:", mongoose.connection.db.databaseName);
    })
    .catch((e) => console.error("❌ MongoDB connection error:", e.message));
} else {
  console.log("⚠️  MongoDB URI not found. Running in memory-only mode.");
  console.log("💡 Add MONGO_URI to server/.env for persistent storage.");
}


// simple health route
app.get("/health", (req, res) => {
  res.json({ ok: true, service: "pulse-action-cards-mern", time: new Date().toISOString() });
});

// default route
app.get("/", (req, res) => {
  res.send("API is running. Try GET /health");
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`API up on http://localhost:${PORT}`);
});
