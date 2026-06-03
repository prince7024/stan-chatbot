import pdf from "pdf-parse";
import { getEmbedding } from "./embeddings.js";
import { addVector } from "./pinecone.js";

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

function normalizeText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function splitText(text) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + CHUNK_SIZE, text.length);
    let chunk = text.slice(start, end);

    if (end < text.length) {
      const lastSpace = chunk.lastIndexOf(" ");
      if (lastSpace > Math.floor(CHUNK_SIZE * 0.75)) {
        chunk = chunk.slice(0, lastSpace);
        end = start + chunk.length;
      }
    }

    chunks.push(chunk.trim());
    start += CHUNK_SIZE - CHUNK_OVERLAP;
  }

  return chunks.filter((chunk) => chunk.length > 0);
}

export async function processDocument(file, userId) {
  if (!file || file.mimetype !== "application/pdf") {
    throw new Error("Only PDF uploads are supported");
  }

  const pdfData = await pdf(file.buffer);
  const text = normalizeText(pdfData.text || "");
  const chunks = splitText(text);

for (let index = 0; index < chunks.length; index += 1) {
  const chunkText = chunks[index];

  if (!chunkText || !chunkText.trim()) {
    continue;
  }

  const embedding = await getEmbedding(chunkText);

  console.log("Chunk Length:", chunkText.length);
  console.log("Embedding Length:", embedding?.length);

  if (!embedding || embedding.length === 0) {
    continue;
  }

  await addVector({
    userId,
    text: chunkText,
    embedding,
    source: file.originalname,
    chunkIndex: index
  });
}

  return {
    documentName: file.originalname,
    chunkCount: chunks.length
  };
}
