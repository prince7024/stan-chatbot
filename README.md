# Assist-Chatbot 🤖

## Overview
Assist-Chatbot is a RAG-based AI Assistant that enables document-aware conversations using PDF uploads, semantic search, vector embeddings, and LLM-powered response generation.

## Features
- PDF Upload & Document Ingestion
- Text Chunking
- Semantic Search
- MiniLM Embeddings
- Pinecone Vector Database
- Retrieval-Augmented Generation (RAG)
- Context-Aware Question Answering
- MongoDB Logging
- Responsive Chat Interface


## 📸Screenshots

### Chat Interface

![Chat Interface](./screenshots/chatUI.png)


## Architecture

```text
User
 │
 ▼
React Frontend
 │
 ▼
Node.js + Express Backend
 │
 ├── PDF Upload
 │       │
 │       ▼
 │   Text Extraction
 │       │
 │       ▼
 │   Chunking
 │       │
 │       ▼
 │  Embeddings
 │       │
 │       ▼
 │   Pinecone
 │
 ▼
User Query
 │
 ▼
Embedding Generation
 │
 ▼
Pinecone Retrieval
 │
 ▼
Groq (Llama 3.3)
 │
 ▼
Response
```

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js

### AI
- Groq (Llama 3.3)
- Xenova/all-MiniLM-L6-v2 Embeddings
- Retrieval-Augmented Generation (RAG)

### Database
- MongoDB Atlas
- Pinecone Vector Database

## Installation

### Clone Repository

```bash
git clone https://github.com/prince7024/Assist-chatbot.git
cd assist-chatbot
```

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

```env
MONGO_URI=your_mongodb_uri
GROQ_API_KEY=your_groq_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=assist-chatbot
```

## Author
Prince Kumar Choudhary
