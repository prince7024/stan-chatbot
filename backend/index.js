import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import axios from "axios";
import { index } from "./services/pinecone.js";
import { generateResponse } from "./services/llm.js";
import chatRoutes from "./routes/chat.js";
import uploadRoutes from "./routes/upload.js";



const app = express();
app.use(cors());
app.use(express.json());


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB Error:", err.message);
    process.exit(1);
  });


app.get("/health", (req, res) => {
  res.json({ status: "Backend is running 🚀" });
});

app.get("/test-groq", async (req, res) => {
  const reply = await generateResponse(
    "Reply with: Groq Working"
  );

  res.json({ reply });
});

app.get("/test-pinecone", async (req, res) => {
  try {
    const stats = await index.describeIndexStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json(err.message);
  }
});

import { getEmbedding } from "./services/embeddings.js";

app.get("/test-embedding", async (req, res) => {
  try {
    const embedding = await getEmbedding("Hello World");

    res.json({
      length: embedding.length,
      first5: embedding.slice(0, 5),
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

import { manualTest } from "./services/pinecone.js";

app.get("/manual-upsert", async (req, res) => {
  try {
    const result = await manualTest();
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
});

app.use("/chat", chatRoutes);
app.use("/upload", uploadRoutes);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
