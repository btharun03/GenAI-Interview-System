const express = require('express');
const { sendReport } = require('../services/emailService');
const Session = require('../models/Session');
const router = express.Router();

// Send email report - exact Python logic
router.post('/send', async (req, res) => {
  try {
    console.log('Email report request received:', req.body);
    const { sessionId, email, selList } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    const session = await Session.findOne({ sessionId });
    if (!session) {
      console.log('Session not found:', sessionId);
      return res.status(404).json({ error: 'Session not found' });
    }
    
    // Python: cd['solution_outline']
    const codingOutline = session.pack?.coding?.solution_outline || 'Not available';
    
    console.log('Sending email to:', email);
    const result = await sendReport(
      email,
      session.scores || { mcq: 0, coding: 0, behav: 0 },
      selList || [],
      codingOutline,
      session.feedback || 'Not evaluated'
    );
    
    console.log('Email operation completed');
    res.json(result);
  } catch (error) {
    console.error('Email report error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;