const axios = require('axios');
const logger = require('../utils/logger');

const NIM_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = 'meta/llama-3.1-8b-instruct';

const createPrompt = (question, contextChunks) => {
  if (!contextChunks || contextChunks.length === 0) {
    return `Answer the following question based on your general knowledge. If you are unsure, state that you don't know.\n\nQuestion: ${question}`;
  }

  const contextStr = contextChunks.map((c, i) => `[Source ${i + 1} - ${c.fileName}, Page ${c.page}]: ${c.text}`).join('\n\n');
  
  return `You are a helpful AI assistant called 'Ask My Notes'. Use ONLY the following provided context to answer the user's question. 
If the answer is not contained in the provided context, politely state that you cannot answer based on the available notes. 
Do not use outside knowledge. 

IMPORTANT: At the end of your answer, you MUST list the sources you used in exactly this format:
Sources:
* [filename] (Page [page number])

Context:
${contextStr}

Question: ${question}

Answer:`;
};

/**
 * Sends request to NVIDIA NIM API with streaming and tracks cost telemetry.
 * @param {string} question 
 * @param {Array} contextChunks 
 * @param {Object} res Express response object to stream data to
 * @param {Function} onComplete Callback invoked with (fullAnswer, totalTokens, estimatedCost) when stream ends
 */
const askQuestionStream = async (question, contextChunks, res, onComplete) => {
  const apiKey = process.env.NVIDIA_NIM_API_KEY;
  if (!apiKey) {
    throw new Error('NVIDIA_NIM_API_KEY is missing');
  }

  const prompt = createPrompt(question, contextChunks);
  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const response = await axios.post(
        NIM_API_URL,
        {
          model: MODEL,
          messages: [
            { role: 'user', content: prompt }
          ],
          stream: true,
          max_tokens: 1024,
          temperature: 0.2,
          stream_options: { include_usage: true }
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'Accept': 'text/event-stream'
          },
          responseType: 'stream',
          timeout: 10000 
        }
      );

      let fullAnswer = '';
      let finalTokens = 0;
      let finalCost = 0;

      // Handle the stream manually so we can intercept the [DONE] or usage events
      response.data.on('data', (chunk) => {
        const lines = chunk.toString().split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.replace('data: ', ''));
              
              if (data.choices && data.choices[0] && data.choices[0].delta && data.choices[0].delta.content) {
                fullAnswer += data.choices[0].delta.content;
              }

              // Check if usage telemetry exists in the final chunk
              if (data.usage) {
                // Approximate cost: Llama-3.1-8B is roughly $0.20 per 1M input/output tokens on NIM
                const totalTokens = data.usage.total_tokens || 0;
                const estimatedCost = (totalTokens / 1000000) * 0.20;
                
                finalTokens = totalTokens;
                finalCost = estimatedCost.toFixed(6);

                res.write(`data: ${JSON.stringify({ 
                  type: 'telemetry', 
                  tokens: finalTokens, 
                  cost: finalCost
                })}\n\n`);
              }
            } catch (e) {
              // Ignore partial JSON chunks
            }
          }
        }
        res.write(chunk); // Pipe original chunk
      });

      response.data.on('end', () => {
        res.end();
        if (onComplete) {
          onComplete(fullAnswer, finalTokens, finalCost);
        }
      });

      response.data.on('error', (err) => {
        logger.error('Stream error from NIM API', { error: err.message });
        if (!res.headersSent) res.status(500).end();
      });

      return; 
    } catch (error) {
      attempt++;
      logger.warn(`NVIDIA API call failed, attempt ${attempt}/${maxRetries}`, { error: error.message });
      
      if (attempt >= maxRetries) {
        logger.error('Max retries reached for NVIDIA API', { error: error.message });
        if (!res.headersSent) {
          res.status(502).json({ success: false, error: 'Failed to generate answer from AI service' });
        }
        return;
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
};

module.exports = {
  askQuestionStream
};
