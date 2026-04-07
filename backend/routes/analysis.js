const express = require('express');
const { resumeVsJdScore } = require('../services/analysisService');
const { generateSuggestions } = require('../services/geminiService');
const router = express.Router();

// Analyze resume vs JD match - delegates to Python for exact parity
router.post('/match', async (req, res) => {
  try {
    console.log('Analysis match request received');
    const { resumeText, jdText } = req.body;
    
    if (!resumeText || !jdText) {
      return res.status(400).json({ error: 'Resume text and JD text are required' });
    }
    
    console.log('Delegating scoring to Python microservice...');
    // Now async - delegates to Python for exact SentenceTransformer parity
    const matchPct = await resumeVsJdScore(resumeText, jdText);
    console.log('Python scoring completed:', matchPct);
    
    res.json({ matchPct });
  } catch (error) {
    console.error('Analysis match error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate improvement suggestions
router.post('/suggestions', async (req, res) => {
  try {
    console.log('Analysis suggestions request received');
    const { resumeText, jdText } = req.body;
    
    if (!resumeText || !jdText) {
      return res.status(400).json({ error: 'Resume text and JD text are required' });
    }
    
    console.log('Generating suggestions...');
    const suggestions = await generateSuggestions(resumeText, jdText);
    console.log('Suggestions generated successfully');
    
    res.json({ suggestions });
  } catch (error) {
    console.error('Analysis suggestions error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;