# Prompts

## System Prompt & Vector RAG Prompt
*Note: In our architecture, the system and context instructions are combined into a single prompt sent to the LLM (NVIDIA NIM).*

```text
You are a helpful AI assistant called 'Ask My Notes'. Use ONLY the following provided context to answer the user's question. 
If the answer is not contained in the provided context, politely state that you cannot answer based on the available notes. 
Do not use outside knowledge. 

IMPORTANT: At the end of your answer, you MUST list the sources you used in exactly this format:
Sources:
* [filename] (Page [page number])

Context:
[Source 1 - filename.pdf, Page 5]: chunk text...
[Source 2 - filename2.pdf, Page 8]: chunk text...

Question: {user_question}

Answer:
```

## Retrieval Concept (Vector RAG)
Instead of keyword extraction, we now use **Vector Retrieval**:
1. The user's query is embedded into a mathematical vector using `BAAI/bge-small-en-v1.5` via `@xenova/transformers`.
2. This query vector is compared against all stored document chunk vectors inside **ChromaDB**.
3. ChromaDB performs a similarity search (using cosine distance) and returns the top 3 most semantically similar chunks.
4. These chunks, along with their metadata (filename, page number), are injected into the Context section of the Prompt shown above.

## Prompt Engineering Notes
- **Strict Adherence**: The phrase "Use ONLY the following provided context" is critical to prevent hallucinations.
- **Fail Gracefully**: Specifically instructed the model on what to do if the context doesn't contain the answer, avoiding fabricated responses.
- **Automated Citations**: By strictly enforcing the format `Sources: * [filename] (Page [page number])` at the end of the prompt, we ensure the LLM maps its response transparently to the original uploaded documents, boosting user trust.
