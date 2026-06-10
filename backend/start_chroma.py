import chromadb
import sys

try:
    print("Starting ChromaDB Server...", flush=True)
    # The 'chroma run --path' equivalent in python
    import uvicorn
    from chromadb.app import app
    from chromadb.config import Settings

    # Apply settings for local persistent storage
    import chromadb.api.fastapi
    import chromadb.server.fastapi

    # Actually, the easiest way to run chroma programmatically is to invoke its CLI entrypoint
    from chromadb.cli.cli import run
    run(path="./chroma_db", host="127.0.0.1", port=8000)

except Exception as e:
    print(f"Failed to start Chroma: {e}", flush=True)
    sys.exit(1)
