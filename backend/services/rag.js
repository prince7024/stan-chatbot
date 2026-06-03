import { getEmbedding } from "./embeddings.js";
import { searchSimilar } from "./pinecone.js";
import { generateResponse } from "./llm.js";

export async function answerWithRAG(question, userId, topK = 5) {
  const queryEmbedding = await getEmbedding(question);

  const retrievedChunks = await searchSimilar(
    queryEmbedding,
    userId,
    topK
  );

  const context = retrievedChunks
    .map((chunk) => chunk.text)
    .join("\n\n");

const prompt = `
You are a helpful assistant.

Document Context:
${context}

User Message:
${question}

Rules:
1. Use the document context only when it is relevant.
2. If the user is introducing new information, do not contradict them using old document data.
3. If the user asks about the document, answer using the document.
4. If the answer is not found in the document, say so.
5. Respond naturally.
`;

const answer = await generateResponse(prompt);

  return {
    answer,
    retrievedChunks,
  };
}