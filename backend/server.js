require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const logger = require('./src/utils/logger');
const errorHandler = require('./src/middleware/errorHandler');

const pdfRoutes = require('./src/routes/pdfRoutes');
const chatRoutes = require('./src/routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', apiLimiter);

// Routes
app.use('/api/pdf', pdfRoutes);
app.use('/api/chat', chatRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global Error Handler
app.use(errorHandler);

const { spawn } = require('child_process');

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
  
  // Start ChromaDB local server
  const chromaProcess = spawn('chroma', ['run', '--path', './chroma_db', '--port', '8000'], {
    shell: true,
    stdio: 'pipe'
  });

  chromaProcess.stdout.on('data', (data) => {
    logger.info(`ChromaDB: ${data.toString().trim()}`);
  });

  chromaProcess.stderr.on('data', (data) => {
    // Chroma uses stderr for logs mostly
    logger.info(`ChromaDB: ${data.toString().trim()}`);
  });

  chromaProcess.on('error', (err) => {
    logger.error(`Failed to start ChromaDB: ${err.message}`);
  });
});
