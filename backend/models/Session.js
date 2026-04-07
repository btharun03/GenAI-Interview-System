const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  pack: {
    mcqs: [{
      q: String,
      opts: [String]
    }],
    coding: [{
      title: String,
      question: String,
      function_signature: String,
      test_cases: [mongoose.Schema.Types.Mixed],
      solution_outline: String
    }],
    behavioural: [String]
  },
  scores: {
    mcq: { type: Number, default: 0 },
    coding: { type: Number, default: 0 },
    behav: { type: Number, default: 0 }
  },
  feedback: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Session', SessionSchema);