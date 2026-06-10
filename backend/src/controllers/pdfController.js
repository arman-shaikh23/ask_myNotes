const fs = require('fs').promises;
const path = require('path');
const pdfService = require('../services/pdfService');
const logger = require('../utils/logger');

const uploadPdf = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No PDF file uploaded' });
    }

    if (req.file.mimetype !== 'application/pdf') {
      // Clean up invalid file
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ success: false, error: 'Only PDF files are allowed' });
    }

    const note = await pdfService.processPdf(req.file);
    
    res.status(200).json({ success: true, note });
  } catch (error) {
    // Attempt to clean up file if processing fails
    if (req.file && req.file.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    next(error);
  }
};

const listPdfs = async (req, res, next) => {
  try {
    const notes = await pdfService.getNotes();
    const summarizedNotes = notes.map(n => ({
      id: n.id,
      fileName: n.fileName,
      uploadDate: n.uploadDate,
      chunkCount: n.chunks ? n.chunks.length : 0
    }));
    
    res.status(200).json({ success: true, notes: summarizedNotes });
  } catch (error) {
    next(error);
  }
};

const deletePdf = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pdfService.deleteNote(id);
    res.status(200).json({ success: true, message: 'PDF deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadPdf,
  listPdfs,
  deletePdf
};
