const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logFile = path.join(logDir, 'app.log');

const formatMessage = (level, message, meta) => {
  const timestamp = new Date().toISOString();
  const metaStr = meta ? ` | ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}\n`;
};

const writeLog = (level, message, meta) => {
  const logMessage = formatMessage(level, message, meta);
  fs.appendFileSync(logFile, logMessage);
  
  if (process.env.NODE_ENV !== 'production') {
    if (level === 'error') {
      console.error(logMessage.trim());
    } else {
      console.log(logMessage.trim());
    }
  }
};

module.exports = {
  info: (message, meta) => writeLog('info', message, meta),
  error: (message, meta) => writeLog('error', message, meta),
  warn: (message, meta) => writeLog('warn', message, meta),
  debug: (message, meta) => writeLog('debug', message, meta),
};
