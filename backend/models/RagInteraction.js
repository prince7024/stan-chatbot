import mongoose from "mongoose";

const ragInteractionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  question: { type: String, required: true },
  retrievedChunks: [
    {
      text: String,
      source: String,
      chunkIndex: Number,
      score: Number
    }
  ],
  response: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("RagInteraction", ragInteractionSchema);
