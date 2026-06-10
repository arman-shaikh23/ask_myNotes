# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-06-10

### Added
- Local embeddings using `sentence-transformers` (`BAAI/bge-small-en-v1.5`) directly inside Node via `@xenova/transformers`.
- ChromaDB integration for persistent vector storage.
- Vector search algorithms for exact semantic retrieval.
- Top 3 chunk retrieval with strict page number citation mappings.
- Completely upgraded Vector RAG Architecture replacing old keyword-based systems.

## [1.0.0] - 2026-06-10

### Added
- Initial release of Ask My Notes application.
- PDF upload functionality with drag-and-drop support.
- Local text extraction and automated chunking mechanism.
- Custom keyword-based retrieval algorithm for identifying relevant chunks without a vector database.
- Integration with NVIDIA NIM API (`meta/llama-3.1-8b-instruct`).
- Chat UI with streaming answers and markdown rendering.
- Security middlewares implemented (helmet, express-rate-limit).
