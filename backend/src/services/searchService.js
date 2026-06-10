const { getNotes } = require('./pdfService');
const logger = require('../utils/logger');

// Stop words to filter out common insignificant words
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'if', 'in', 
  'into', 'is', 'it', 'no', 'not', 'of', 'on', 'or', 'such', 'that', 'the', 
  'their', 'then', 'there', 'these', 'they', 'this', 'to', 'was', 'will', 'with',
  'what', 'why', 'how', 'when', 'who', 'where', 'do', 'does', 'did', 'can', 'could',
  'would', 'should'
]);

/**
 * Normalizes and extracts keywords from text.
 * @param {string} text 
 * @returns {Array<string>} Array of keywords
 */
const extractKeywords = (text) => {
  if (!text) return [];
  // Lowercase and remove punctuation
  const cleanText = text.toLowerCase().replace(/[^\w\s]/g, ' ');
  // Split by whitespace and filter stop words and short words
  return cleanText.split(/\s+/).filter(word => word.length > 2 && !STOP_WORDS.has(word));
};

/**
 * Scores a chunk based on keyword matches from the question.
 * @param {string} chunk Text chunk
 * @param {Array<string>} keywords Question keywords
 * @returns {number} Match score
 */
const scoreChunk = (chunk, keywords) => {
  if (!chunk || !keywords.length) return 0;
  
  let score = 0;
  const chunkLower = chunk.toLowerCase();
  
  keywords.forEach(keyword => {
    // Simple regex to find exact word matches
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = chunkLower.match(regex);
    if (matches) {
      score += matches.length;
    }
  });
  
  return score;
};

/**
 * Finds the most relevant chunks across all uploaded notes.
 * @param {string} question The user's question
 * @param {number} topK Number of chunks to return
 * @returns {Array<{text: string, fileName: string, score: number, page: number}>} Top relevant chunks
 */
const searchRelevantChunks = async (question, topK = 5) => {
  try {
    const notes = await getNotes();
    if (!notes || notes.length === 0) {
      return [];
    }

    const keywords = extractKeywords(question);
    if (keywords.length === 0) return [];

    let allChunks = [];

    // Flatten all chunks with their source file info
    notes.forEach(note => {
      if (note.chunks && Array.isArray(note.chunks)) {
        note.chunks.forEach(chunk => {
          // Handle old format where chunks might be just strings
          const text = typeof chunk === 'string' ? chunk : chunk.text;
          const page = typeof chunk === 'object' && chunk.page ? chunk.page : 'Unknown';
          
          allChunks.push({
            text: text,
            fileName: note.fileName,
            id: note.id,
            page: page
          });
        });
      }
    });

    // Score chunks
    const scoredChunks = allChunks.map(chunkObj => {
      const score = scoreChunk(chunkObj.text, keywords);
      return { ...chunkObj, score };
    });

    // Filter out chunks with 0 score, then sort descending
    const relevantChunks = scoredChunks
      .filter(chunk => chunk.score > 0)
      .sort((a, b) => b.score - a.score);

    return relevantChunks.slice(0, topK);
  } catch (error) {
    logger.error('Error in searchRelevantChunks', { error: error.message });
    throw error;
  }
};

module.exports = {
  searchRelevantChunks,
  extractKeywords
};
