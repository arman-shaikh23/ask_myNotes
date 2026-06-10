const { searchRelevantChunks } = require('../services/retrievalService');
const { askQuestionStream } = require('../services/aiService');
const { saveChat, getChats } = require('../services/chatService');
const logger = require('../utils/logger');

const askQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({ success: false, error: 'Question is required and must be a string' });
    }

    // 1. Search for relevant chunks using Vector Retrieval (ChromaDB)
    const relevantChunks = await searchRelevantChunks(question);

    // 2. Set headers for SSE (Server-Sent Events)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Send context to frontend as the first custom event/data so the UI can show sources
    res.write(`data: ${JSON.stringify({ type: 'sources', sources: relevantChunks })}\n\n`);

    // 3. Send to NVIDIA NIM and pipe the result back to the client
    await askQuestionStream(question, relevantChunks, res, async (fullAnswer, tokens, cost) => {
      // 4. Save the chat history asynchronously once the stream finishes
      if (fullAnswer) {
        await saveChat(question, fullAnswer, tokens, cost);
      }
    });

  } catch (error) {
    logger.error('Error in askQuestion controller', { error: error.message });
    // If headers are already sent, we can't send a standard JSON error response.
    // We send an SSE error message instead.
    if (!res.headersSent) {
      next(error);
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', error: 'Failed to generate answer' })}\n\n`);
      res.end();
    }
  }
};

const getChatHistory = async (req, res, next) => {
  try {
    const chats = await getChats();
    // Return chats sorted by newest first
    const sortedChats = chats.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.status(200).json({ success: true, chats: sortedChats });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  askQuestion,
  getChatHistory
};
