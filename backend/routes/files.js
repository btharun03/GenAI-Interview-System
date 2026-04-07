const express = require('express');
const { upload, extractText } = require('../services/fileService');
const router = express.Router();

// Upload and extract text from files
router.post('/upload', upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'jd', maxCount: 1 }
]), async (req, res) => {
  try {
    console.log('Files received:', req.files);
    
    if (!req.files || !req.files.resume || !req.files.jd) {
      return res.status(400).json({ error: 'Both resume and job description files are required' });
    }
    
    const resumeFile = req.files.resume[0];
    const jdFile = req.files.jd[0];
    
    console.log('Processing resume:', resumeFile.originalname);
    console.log('Processing JD:', jdFile.originalname);
    
    const resumeText = await extractText(resumeFile);
    const jdText = await extractText(jdFile);
    
    console.log('Text extraction completed');
    
    res.json({
      resumeText: resumeText.substring(0, 100) + '...', // Log first 100 chars
      jdText: jdText.substring(0, 100) + '...',
      fullResumeText: resumeText,
      fullJdText: jdText
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;