const fs = require('fs').promises;
const path = require('path');
const pdfParse = require('pdf-parse');
const { chunkText } = require('./chunkService');
const { storeEmbeddings } = require('./retrievalService');
const logger = require('../utils/logger');

const DATA_FILE = path.join(__dirname, '../../data/notes.json');

// Initialize data file if it doesn't exist
const initDataFile = async () => {
  try {
    await fs.access(DATA_FILE);
  } catch (error) {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify([]));
  }
};

initDataFile();

const getNotes = async () => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    logger.error('Error reading notes.json', { error: error.message });
    return [];
  }
};

const saveNote = async (note) => {
  const notes = await getNotes();
  // Ensure we don't duplicate
  if (!notes.find(n => n.fileName === note.fileName)) {
    notes.push(note);
    await fs.writeFile(DATA_FILE, JSON.stringify(notes, null, 2));
  }
};

const deleteNote = async (id) => {
  const notes = await getNotes();
  const filtered = notes.filter(n => n.id !== id);
  await fs.writeFile(DATA_FILE, JSON.stringify(filtered, null, 2));
  // Note: For a complete system, we should also delete embeddings from ChromaDB here, 
  // but we are focusing on the core RAG flow for now.
};

const processPdf = async (file) => {
  try {
    // 1. Check if we already have it
    const notes = await getNotes();
    if (notes.find(n => n.fileName === file.originalname)) {
      throw new Error('PDF already uploaded and processed.');
    }

    const dataBuffer = await fs.readFile(file.path);
    const pages = [];
    
    // Custom page render to capture page numbers
    const render_page = function(pageData) {
      return pageData.getTextContent().then(function(textContent) {
        let text = '';
        for (let item of textContent.items) {
          text += item.str + ' ';
        }
        pages.push({ page: pageData.pageIndex + 1, text: text.trim() });
        return text;
      });
    };

    await pdfParse(dataBuffer, { pagerender: render_page });
    
    if (!pages || pages.length === 0) {
      throw new Error('PDF contains no extractable text');
    }

    // 2. Chunk the parsed pages
    const chunks = chunkText(pages);
    
    // 3. Store in ChromaDB using sentence-transformers embeddings
    await storeEmbeddings(chunks, file.originalname);

    // 4. Save metadata to notes.json for the UI Sidebar
    const note = {
      id: Date.now().toString(),
      fileName: file.originalname,
      uploadDate: new Date().toISOString()
      // We no longer store the massive raw chunks array in JSON!
    };

    await saveNote(note);
    return note;
  } catch (error) {
    logger.error(`Failed to process PDF: ${file.originalname}`, { error: error.message });
    throw error;
  }
};

module.exports = {
  processPdf,
  getNotes,
  deleteNote
};
