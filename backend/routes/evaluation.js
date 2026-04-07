const express = require('express');
const { executeCode } = require('../services/signatureAwareJudge');
const { evaluateBehavioralAnswer } = require('../services/geminiService');
const Session = require('../models/Session');
const router = express.Router();

// Evaluate MCQ answers - exact Python logic
router.post('/mcq', async (req, res) => {
  try {
    const { sessionId, answers } = req.body;
    
    let correctCnt = 0;
    const selList = [];
    
    // Python: for idx, mcq in enumerate(st.session_state.pack["mcqs"], 1):
    answers.forEach(answer => {
      // Python: correct_opt = next(opt for opt in mcq["opts"] if "*" in opt)
      const correctOpt = answer.opts.find(opt => opt.includes('*'));
      // Python: answer = correct_opt.replace("*", "").strip()
      const correctAnswer = correctOpt.replace('*', '').trim();
      
      // Python: sel_list.append({"q": mcq["q"], "sel": sel, "true": answer})
      selList.push({
        q: answer.q,
        sel: answer.selected,
        true: correctAnswer
      });
      
      // Python: correct_cnt += (sel == answer)
      if (answer.selected === correctAnswer) {
        correctCnt++;
      }
    });
    
    // Python: st.session_state.scores["mcq"] = correct_cnt * 5
    const mcqScore = correctCnt * 5; // Max 10 points for 2 MCQs
    
    // Update session
    await Session.findOneAndUpdate(
      { sessionId },
      { 'scores.mcq': mcqScore },
      { upsert: true }
    );
    
    res.json({ score: mcqScore, selList });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Execute and evaluate code - exact Python logic
router.post('/coding', async (req, res) => {
  try {
    const { sessionId, code, language, testCases } = req.body;
    
    const result = await executeCode(code, language, testCases);
    
    // Python: st.session_state.scores["coding"] = score
    // Python: score = int((passed / total) * 10)
    await Session.findOneAndUpdate(
      { sessionId },
      { 'scores.coding': result.score },
      { upsert: true }
    );
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Evaluate behavioral answer - exact Python logic
router.post('/behavioral', async (req, res) => {
  try {
    const { sessionId, question, answer } = req.body;
    
    const evaluation = await evaluateBehavioralAnswer(question, answer);
    
    // Python: st.session_state.scores["behav"] = min(score, 10)
    // Python: st.session_state.feedback = feedback
    await Session.findOneAndUpdate(
      { sessionId },
      { 
        'scores.behav': evaluation.score, // Max 10 points
        feedback: evaluation.evaluation
      },
      { upsert: true }
    );
    
    res.json(evaluation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;