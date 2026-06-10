const { ChromaClient } = require('chromadb');
const { pipeline, env } = require('@xenova/transformers');
const logger = require('../utils/logger');
const path = require('path');

// Disable remote models caching in production if needed, but for now we let it cache
env.localModelPath = path.join(__dirname, '../../models');
env.allowRemoteModels = true; // allow downloading the model the first time

const CHROMA_URL = 'http://localhost:8000';
let chromaClient = null;
let collection = null;
let embedder = null;
const COLLECTION_NAME = 'ask_my_notes_collection';

/**
 * Initializes the local embedding model BAAI/bge-small-en-v1.5
 */
const initEmbedder = async () => {
  if (!embedder) {
    logger.info('Loading local embedding model: BAAI/bge-small-en-v1.5...');
    embedder = await pipeline('feature-extraction', 'Xenova/bge-small-en-v1.5');
    logger.info('Embedding model loaded successfully.');
  }
  return embedder;
};

/**
 * Connects to the local ChromaDB server and initializes the collection.
 */
const initChroma = async () => {
  try {
    if (!chromaClient) {
      chromaClient = new ChromaClient({ path: CHROMA_URL });
    }
    
    // Check if collection exists or create it
    collection = await chromaClient.getOrCreateCollection({
      name: COLLECTION_NAME,
      metadata: { "hnsw:space": "cosine" }
    });
    
    logger.info('ChromaDB collection initialized successfully.');
  } catch (error) {
    logger.error('Failed to initialize ChromaDB. Make sure the local Chroma server is running on port 8000.', { error: error.message });
  }
};

/**
 * Generates embeddings for a given text using the local model.
 * @param {string} text 
 * @returns {Array<number>} 384-dimensional vector
 */
const createEmbeddings = async (text) => {
  const model = await initEmbedder();
  const result = await model(text, { pooling: 'mean', normalize: true });
  return Array.from(result.data);
};

/**
 * Processes chunks, generates embeddings, and stores them in ChromaDB.
 * @param {Array<{page: number, text: string}>} chunks 
 * @param {string} fileName 
 */
const storeEmbeddings = async (chunks, fileName) => {
  if (!collection) await initChroma();
  if (!collection) throw new Error('ChromaDB not initialized');

  logger.info(`Checking if ${fileName} is already embedded...`);
  // Simple check: we can query metadata to see if the file exists. 
  // For safety, we just generate random IDs or deterministic IDs.
  
  const ids = [];
  const embeddings = [];
  const metadatas = [];
  const documents = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const chunkId = `${fileName}_page${chunk.page}_chunk${i}_${Date.now()}`;
    
    const vector = await createEmbeddings(chunk.text);
    
    ids.push(chunkId);
    embeddings.push(vector);
    metadatas.push({
      page: chunk.page,
      file: fileName
    });
    documents.push(chunk.text);
  }

  if (ids.length > 0) {
    logger.info(`Upserting ${ids.length} chunks into ChromaDB for ${fileName}...`);
    await collection.upsert({
      ids,
      embeddings,
      metadatas,
      documents
    });
    logger.info('Successfully stored embeddings in ChromaDB.');
  }
};

/**
 * Searches ChromaDB for the top 3 most relevant chunks.
 * @param {string} question 
 * @returns {Array<{text: string, fileName: string, page: number}>} Top 3 chunks
 */
const searchRelevantChunks = async (question) => {
  if (!collection) await initChroma();
  if (!collection) return [];

  try {
    const queryVector = await createEmbeddings(question);
    
    const results = await collection.query({
      queryEmbeddings: [queryVector],
      nResults: 3
    });

    const relevantChunks = [];
    
    if (results.documents && results.documents[0]) {
      for (let i = 0; i < results.documents[0].length; i++) {
        relevantChunks.push({
          text: results.documents[0][i],
          fileName: results.metadatas[0][i].file,
          page: results.metadatas[0][i].page
        });
      }
    }
    
    return relevantChunks;
  } catch (error) {
    logger.error('Error querying ChromaDB', { error: error.message });
    return [];
  }
};

module.exports = {
  initChroma,
  createEmbeddings,
  storeEmbeddings,
  searchRelevantChunks
};
