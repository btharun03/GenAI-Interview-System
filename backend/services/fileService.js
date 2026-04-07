const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOCX, and TXT files are allowed'));
    }
  }
});

// Exact Python extract_text function logic
const extractText = async (file) => {
  try {
    const name = file.originalname.toLowerCase();
    
    if (name.endsWith('.txt')) {
      const text = fs.readFileSync(file.path, 'utf8');
      // Clean up file after reading
      fs.unlinkSync(file.path);
      return text;
    }
    
    if (name.endsWith('.pdf')) {
      const dataBuffer = fs.readFileSync(file.path);
      
      // Suppress PDF parsing warnings
      const originalConsoleWarn = console.warn;
      console.warn = () => {};
      
      try {
        const data = await pdfParse(dataBuffer, {
          // Options to handle problematic PDFs
          max: 0, // No page limit
          version: 'v1.10.100' // Use specific version
        });
        console.warn = originalConsoleWarn;
        
        // Clean up file after reading
        fs.unlinkSync(file.path);
        return data.text || '';
      } catch (pdfError) {
        console.warn = originalConsoleWarn;
        console.log('PDF parsing with pdf-parse failed, trying fallback...');
        
        // Fallback: try to extract basic text
        const text = dataBuffer.toString('utf8').replace(/[^\x20-\x7E\n\r\t]/g, ' ');
        fs.unlinkSync(file.path);
        return text;
      }
    }
    
    if (name.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ path: file.path });
      // Clean up file after reading
      fs.unlinkSync(file.path);
      return result.value;
    }
    
    return "Unsupported file format";
  } catch (error) {
    // Clean up file on error
    if (file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    throw error;
  }
};

module.exports = { upload, extractText };