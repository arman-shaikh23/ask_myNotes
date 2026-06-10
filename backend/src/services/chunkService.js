/**
 * Chunks text from pages into smaller segments with an overlap, preserving page references.
 * @param {Array<{page: number, text: string}>} pages Array of parsed pages.
 * @param {number} chunkSize Maximum characters per chunk.
 * @param {number} overlap Characters to overlap between chunks.
 * @returns {Array<{page: number, text: string}>} Array of text chunks with page citations.
 */
const chunkText = (pages, chunkSize = 1000, overlap = 200) => {
  if (!pages || !Array.isArray(pages) || pages.length === 0) return [];
  
  const chunks = [];
  
  for (const pageObj of pages) {
    if (!pageObj.text) continue;
    
    const cleanText = pageObj.text.replace(/\s+/g, ' ').trim();
    let i = 0;
    
    while (i < cleanText.length) {
      const end = Math.min(i + chunkSize, cleanText.length);
      
      let breakPoint = end;
      if (breakPoint < cleanText.length) {
        const lastPeriod = cleanText.lastIndexOf('.', breakPoint);
        const lastSpace = cleanText.lastIndexOf(' ', breakPoint);
        
        if (lastPeriod > i + chunkSize * 0.8) {
          breakPoint = lastPeriod + 1; 
        } else if (lastSpace > i + chunkSize * 0.8) {
          breakPoint = lastSpace + 1; 
        }
      }
      
      const chunkTextPart = cleanText.substring(i, breakPoint).trim();
      
      if (chunkTextPart.length > 0) {
        chunks.push({
          page: pageObj.page,
          text: chunkTextPart
        });
      }
      
      if (breakPoint === cleanText.length) {
        break;
      }
      
      i = breakPoint - overlap;
      if (i <= chunks[chunks.length - 1].text.length - chunkSize + overlap) {
          i += overlap; 
      }
      if (i < 0) i = 0;
    }
  }
  
  return chunks;
};

module.exports = {
  chunkText
};
