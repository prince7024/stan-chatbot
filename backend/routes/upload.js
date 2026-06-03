import express from "express";
import multer from "multer";
import { processDocument } from "../services/documentProcessor.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const { userId } = req.body;
    const file = req.file;

    if (!userId || !file) {
      return res.status(400).json({ error: "userId and file are required" });
    }

    const result = await processDocument(file, userId);
    return res.json({ success: true, ...result });
  } catch (error) {
    console.error("Upload error:", error.response?.data || error.message || error);
    return res.status(500).json({ success: false, error: "Document upload failed" });
  }
});

export default router;
