import axios from 'axios';

const API_BASE = 'http://localhost:5004/api';

// File upload service
export const fileService = {
  uploadFiles: async (resumeFile, jdFile) => {
    const formData = new FormData();
    formData.append('resume', resumeFile);
    formData.append('jd', jdFile);
    
    const response = await axios.post(`${API_BASE}/files/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};

// Analysis service
export const analysisService = {
  analyzeMatch: async (resumeText, jdText) => {
    const response = await axios.post(`${API_BASE}/analysis/match`, {
      resumeText,
      jdText
    });
    return response.data;
  },
  
  getSuggestions: async (resumeText, jdText) => {
    const response = await axios.post(`${API_BASE}/analysis/suggestions`, {
      resumeText,
      jdText
    });
    return response.data;
  }
};

// Question service
export const questionService = {
  generateQuestions: async (resumeText, jdText, sessionId, questionCounts) => {
    const response = await axios.post(`${API_BASE}/questions/generate`, {
      resumeText,
      jdText,
      sessionId,
      questionCounts
    });
    return response.data;
  }
};

// Evaluation service
export const evaluationService = {
  evaluateMCQ: async (sessionId, answers) => {
    const response = await axios.post(`${API_BASE}/evaluation/mcq`, {
      sessionId,
      answers
    });
    return response.data;
  },
  
  evaluateCoding: async (sessionId, code, language, testCases) => {
    const response = await axios.post(`${API_BASE}/evaluation/coding`, {
      sessionId,
      code,
      language,
      testCases
    });
    return response.data;
  },
  
  evaluateBehavioral: async (sessionId, question, answer) => {
    const response = await axios.post(`${API_BASE}/evaluation/behavioral`, {
      sessionId,
      question,
      answer
    });
    return response.data;
  }
};

// Session service
export const sessionService = {
  getSession: async (sessionId) => {
    const response = await axios.get(`${API_BASE}/questions/session/${sessionId}`);
    return response.data;
  }
};

// Report service
export const reportService = {
  sendReport: async (sessionId, email, selList) => {
    const response = await axios.post(`${API_BASE}/reports/send`, {
      sessionId,
      email,
      selList
    });
    return response.data;
  }
};