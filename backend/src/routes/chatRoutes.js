const express = require('express');
const { askQuestion, getChatHistory } = require('../controllers/chatController');

const router = express.Router();

router.post('/ask', askQuestion);
router.get('/history', getChatHistory);

module.exports = router;
