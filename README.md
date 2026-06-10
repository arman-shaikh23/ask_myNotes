# Ask My Notes - Vector RAG Application

Ask My Notes is a full-stack, production-ready AI application that allows users to upload PDF documents and ask questions based *only* on the extracted text. It utilizes a true Vector RAG architecture to guarantee accurate citations and minimize hallucinations.

## 🚀 Features

- **Upload & Parse**: Securely upload PDF notes and extract their text natively.
- **Local Embeddings**: Generates highly accurate local vector embeddings using `BAAI/bge-small-en-v1.5` completely free and locally!
- **Vector Search**: Leverages `ChromaDB` for high-performance similarity search to find the exact context across your entire library.
- **Cost Telemetry**: Real-time tracking of AI API token usage and estimated cost per query.
- **Persistent Dashboard**: Stores chat history locally, presenting a beautiful analytical view of total uploads, usage, and spending.
- **Streaming UI**: ChatGPT-like typing effect directly from the LLM, backed by React.

## 🧠 What is RAG?

**RAG (Retrieval-Augmented Generation)** is a technique used to give Large Language Models (LLMs) external knowledge. Instead of relying on the LLM's pre-trained (and potentially outdated or hallucinated) memory, RAG intercepts the user's question, searches a personal database for the exact paragraphs that contain the answer, and hands those paragraphs to the LLM to read before answering.

## 🧮 What are Embeddings?

An **Embedding** is a way of converting text into a massive list of numbers (a vector) that represents the *semantic meaning* of the text. For example, "dog" and "puppy" might be spelled differently, but their embedding vectors point to a very similar location in mathematical space. By using the `BAAI/bge-small-en-v1.5` model locally, we convert every paragraph of your PDFs into vectors. When you ask a question, we convert your question into a vector and find the closest matching paragraphs instantly.

## 📦 Why ChromaDB?

**ChromaDB** is a high-performance vector database optimized for AI workloads. Unlike a traditional SQL database that searches for exact keyword matches, ChromaDB stores our embeddings and can perform complex mathematical operations (like Cosine Similarity) across millions of vectors in milliseconds to find the most relevant information.

## 🏗️ System Architecture

```mermaid
graph TD
    A[User Uploads PDF] --> B(Extract Text & Page #s)
    B --> C(Chunk Text)
    C --> D[Xenova local Embedder]
    D --> E[(ChromaDB Vector Store)]
    
    F[User Asks Question] --> G[Embed Question]
    G --> H{Vector Search in ChromaDB}
    E --> H
    H --> I[Retrieve Top 3 Chunks]
    I --> J[NVIDIA NIM Llama-3.1-8B]
    J --> K[Stream Answer & Citations to UI]
```

## 🛠️ Technology Stack

- **Frontend**: React, Vite, Tailwind CSS v4, `@tailwindcss/typography`, React Router, Lucide Icons.
- **Backend**: Node.js, Express, Multer, `pdf-parse`.
- **AI/ML**: NVIDIA NIM API (`meta/llama-3.1-8b-instruct`), `@xenova/transformers`, `chromadb`.
- **Security**: Helmet, Express Rate Limit, Input Validation.

## 🔧 Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- A valid NVIDIA NIM API Key

## 🚀 Getting Started

1. **Install Dependencies**
```bash
# Frontend
cd frontend
npm install

# Backend
cd backend
npm install
pip install chromadb
```

2. **Environment Variables**
Create a `.env` file in the `backend` directory:
```env
PORT=5000
NVIDIA_NIM_API_KEY=your_nvidia_api_key_here
```

3. **Run the Application**
The backend will automatically start the ChromaDB server for you on port 8000.
```bash
# Start Backend
cd backend
node server.js

# Start Frontend
cd frontend
npm run dev
```
