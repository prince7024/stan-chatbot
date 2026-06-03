import { Pinecone } from "@pinecone-database/pinecone";

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

export const index = pinecone.index(
  process.env.PINECONE_INDEX
);

export async function manualTest() {
  return await index.upsert({
    records: [
      {
        id: "test-vector-1",
        values: Array(384).fill(0.1),
        metadata: {
          test: true,
        },
      },
    ],
  });
}

export async function addVector({
  userId,
  text,
  embedding,
  source = "document",
  chunkIndex = 0,
}) {
  const vector = {
    id: `${userId}-${source}-${chunkIndex}-${Date.now()}`,
    values: [...embedding],
    metadata: {
      userId,
      text,
      source,
      chunkIndex,
    },
  };

  await index.upsert({
    records: [vector],
  });
}

export async function searchSimilar(
  queryEmbedding,
  userId,
  topK = 5
) {
  const result = await index.query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true,
    filter: {
      userId: { $eq: userId },
    },
  });

  const seen = new Set();

  return result.matches
    .filter((match) => {
      const key = match.metadata.text?.slice(0, 200);

      if (seen.has(key)) return false;

      seen.add(key);
      return true;
    })
    .map((match) => ({
      text: match.metadata.text,
      source: match.metadata.source,
      chunkIndex: match.metadata.chunkIndex,
      score: match.score,
    }));
}