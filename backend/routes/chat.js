import express from "express";
import User from "../models/user.js";
import Message from "../models/Message.js";
import RagInteraction from "../models/RagInteraction.js";
import { answerWithRAG } from "../services/rag.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { userId, message } = req.body;

    if (!userId || !message) {
      return res.status(400).json({ error: "userId and message required" });
    }

    let user = await User.findOne({ userId });
    if (!user) {
      user = await User.create({ userId });
    }

    await Message.create({
      userId,
      role: "user",
      content: message
    });

    const { answer, retrievedChunks } = await answerWithRAG(message, userId);
    const reply = answer;

    await Message.create({
      userId,
      role: "assistant",
      content: reply
    });

    await RagInteraction.create({
      userId,
      question: message,
      retrievedChunks,
      response: reply
    });

    res.json({ answer: reply });
  } catch (error) {
    console.error("Chat error:", error.response?.data || error.message);
    res.status(500).json({ error: "Chat failed" });
  }
});

export default router;
