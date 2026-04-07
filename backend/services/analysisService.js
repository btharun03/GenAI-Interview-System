// PYTHON-DELEGATED SCORING SERVICE
// Delegates resume-JD scoring to Python for exact numerical parity with app.py

const { spawn } = require('child_process');
const path = require('path');

// Path to Python scoring script
const PYTHON_SCORER_PATH = path.join(__dirname, '..', 'python_scorer.py');

// ============== PYTHON DELEGATION FUNCTION ==============
const resumeVsJdScore = async (resumeText, jdText) => {
  return new Promise((resolve, reject) => {
    console.log('Delegating scoring to Python microservice...');
    
    // Spawn Python process
    const pythonProcess = spawn('python', [PYTHON_SCORER_PATH]);
    
    let outputData = '';
    let errorData = '';
    
    // Collect stdout
    pythonProcess.stdout.on('data', (data) => {
      outputData += data.toString();
    });
    
    // Collect stderr
    pythonProcess.stderr.on('data', (data) => {
      errorData += data.toString();
    });
    
    // Handle process completion
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        try {
          const result = JSON.parse(outputData);
          if (result.success) {
            console.log('Python scoring completed:', result.score);
            resolve(result.score);
          } else {
            console.error('Python scoring error:', result.error);
            reject(new Error(`Python scoring failed: ${result.error}`));
          }
        } catch (parseError) {
          console.error('Failed to parse Python output:', outputData);
          reject(new Error(`Invalid JSON from Python: ${parseError.message}`));
        }
      } else {
        console.error('Python process failed with code:', code);
        console.error('Python stderr:', errorData);
        reject(new Error(`Python process exited with code ${code}: ${errorData}`));
      }
    });
    
    // Handle process errors
    pythonProcess.on('error', (error) => {
      console.error('Failed to start Python process:', error);
      reject(new Error(`Failed to start Python scoring: ${error.message}`));
    });
    
    // Send input data to Python
    const inputData = JSON.stringify({
      resumeText,
      jdText
    });
    
    pythonProcess.stdin.write(inputData);
    pythonProcess.stdin.end();
  });
};

// ============== HELPER FUNCTIONS (for compatibility) ==============
// These are kept for any other parts of the system that might use them
// but the main scoring now delegates to Python

const cleanText = (text) => {
  text = text.replace(/\s+/g, ' ');
  text = text.replace(/[^a-zA-Z0-9 ]/g, ' ');
  return text.toLowerCase().trim();
};

const extractCoreCriteriaFromJd = (jdText, topK = 10) => {
  const lowerJd = jdText.toLowerCase();
  
  const requirementLines = lowerJd.split(/[.\n]/).filter(line =>
    ['require', 'experience', 'knowledge', 'familiar', 'understanding', 
     'proficient', 'skill', 'degree'].some(word => line.includes(word))
  );
  
  const tokens = [];
  requirementLines.forEach(line => {
    const matches = line.match(/[a-zA-Z][a-zA-Z0-9\+#\.]{1,}/g) || [];
    tokens.push(...matches);
  });
  
  const stopwords = new Set([
    'experience', 'knowledge', 'familiar', 'understanding',
    'required', 'requirements', 'skills', 'ability', 'strong',
    'good', 'with', 'and', 'or', 'in', 'to', 'of'
  ]);
  
  const keywords = tokens.filter(t => !stopwords.has(t));
  
  const freq = {};
  keywords.forEach(kw => freq[kw] = (freq[kw] || 0) + 1);
  
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK)
    .map(([kw]) => kw);
};

const jdBasedEligibilityBoost = (resumeText, jdKeywords) => {
  const lowerResume = resumeText.toLowerCase();
  const matched = jdKeywords.filter(kw => lowerResume.includes(kw)).length;
  
  if (jdKeywords.length === 0) return 0.0;
  
  const coverage = matched / jdKeywords.length;
  return Math.min(0.12, coverage * 0.12);
};

module.exports = { 
  resumeVsJdScore,  // Now delegates to Python
  extractCoreCriteriaFromJd, 
  jdBasedEligibilityBoost,
  cleanText
};