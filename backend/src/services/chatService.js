const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');

const CHATS_FILE = path.join(__dirname, '../../data/chats.json');

const initChatFile = async () => {
  try {
    await fs.access(CHATS_FILE);
  } catch (error) {
    await fs.mkdir(path.dirname(CHATS_FILE), { recursive: true });
    await fs.writeFile(CHATS_FILE, JSON.stringify([]));
  }
};

initChatFile();

const getChats = async () => {
  try {
    const data = await fs.readFile(CHATS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    logger.error('Error reading chats.json', { error: error.message });
    return [];
  }
};

const saveChat = async (question, answer, tokens, cost) => {
  try {
    const chats = await getChats();
    const chatRecord = {
      id: Date.now().toString(),
      question,
      answer,
      tokens: parseInt(tokens) || 0,
      cost: parseFloat(cost) || 0,
      date: new Date().toISOString()
    };
    chats.push(chatRecord);
    await fs.writeFile(CHATS_FILE, JSON.stringify(chats, null, 2));
    return chatRecord;
  } catch (error) {
    logger.error('Error saving chat', { error: error.message });
  }
};

module.exports = {
  getChats,
  saveChat
};
