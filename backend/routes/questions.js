const express = require('express');
const { generateQuestions } = require('../services/geminiService');
const Session = require('../models/Session');
const router = express.Router();

// Generate interview questions
router.post('/generate', async (req, res) => {
  try {
    console.log('Received question generation request:', req.body);
    const { resumeText, jdText, sessionId, questionCounts } = req.body;
    
    if (!resumeText || !jdText) {
      return res.status(400).json({ error: 'Resume text and JD text are required' });
    }
    
    console.log('Generating questions with counts:', questionCounts);
    const pack = await generateQuestions(resumeText, jdText, questionCounts);
    console.log('Questions generated successfully:', pack);
    
    // Save to session
    await Session.findOneAndUpdate(
      { sessionId },
      { pack },
      { upsert: true, new: true }
    );
    
    res.json({ pack });
  } catch (error) {
    console.error('Question generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get session data
router.get('/session/:sessionId', async (req, res) => {
  try {
    const session = await Session.findOne({ sessionId: req.params.sessionId });
    res.json(session || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;