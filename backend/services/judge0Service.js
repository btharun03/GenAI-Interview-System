const axios = require('axios');

// Add Python-like strip method to String prototype
String.prototype.strip = function() {
  return this.trim();
};

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

// Language mapping - exact Python logic
const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Execute code - exact Python Judge0 integration logic
const executeCode = async (code, language, testCases) => {
  console.log('Executing code with test cases:', testCases);
  
  if (!JUDGE0_KEY) {
    throw new Error('JUDGE0_KEY environment variable is not set');
  }
  
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }
  
  const results = [];
  
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    // Handle both formats: [input, expected] or {input: ..., expected: ...}
    const testInput = Array.isArray(testCase) ? testCase[0] : JSON.stringify(testCase.input);
    const expectedOutput = Array.isArray(testCase) ? testCase[1] : String(testCase.expected);
    
    console.log(`Test case ${i + 1}:`, { input: testInput, expected: expectedOutput });
    
    // Submit to Judge0 - exact Python payload structure (base64_encoded: False)
    const payload = {
      source_code: code,            // plain text - exact Python logic
      language_id: languageId,
      stdin: testInput,             // plain multiline input - exact Python logic
      base64_encoded: false         // exact Python setting
    };
    
    const headers = {
      'X-RapidAPI-Key': JUDGE0_KEY,
      'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
      'Content-Type': 'application/json'
    };
    
    try {
      // Submit code
      const submitResponse = await axios.post(
        `${JUDGE0_API_URL}/submissions`,
        payload,
        { headers }
      );
      
      if (submitResponse.status === 201) {
        const token = submitResponse.data.token;
        
        // Poll for result (max 15s) - exact Python timing
        let result = null;
        for (let attempt = 0; attempt < 15; attempt++) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const resultResponse = await axios.get(
            `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true`,
            { headers }
          );
          
          result = resultResponse.data;
          
          // Python: if result.get("status", {}).get("id") in (1, 2): continue
          if (result.status && [1, 2].includes(result.status.id)) {
            continue; // In Queue / Processing
          }
          break;
        }
        
        if (result) {
          // Python: stdout = base64.b64decode(result.get("stdout", "")).decode().strip()
          const stdout = result.stdout ? 
            Buffer.from(result.stdout, 'base64').toString().strip() : '';
          const stderr = result.stderr ? 
            Buffer.from(result.stderr, 'base64').toString().strip() : '';
          
          console.log(`Test ${i + 1} - Expected: ${expectedOutput}, Got: ${stdout}`);
          
          // Python: if stdout.strip() == expected_output.strip():
          const passed = stdout.trim() === expectedOutput.trim();
          
          results.push({
            testCase: i + 1,
            passed,
            expected: expectedOutput.trim(),
            actual: stdout.trim() || 'No output',
            stderr: stderr,
            status: result.status ? result.status.description : 'Unknown'
          });
        } else {
          results.push({
            testCase: i + 1,
            passed: false,
            status: 'Timeout'
          });
        }
      } else {
        results.push({
          testCase: i + 1,
          passed: false,
          status: 'Submission failed'
        });
      }
    } catch (error) {
      console.error(`Test case ${i + 1} error:`, error.message);
      results.push({
        testCase: i + 1,
        passed: false,
        status: `Error: ${error.message}`
      });
    }
  }
  
  // Calculate score - exact Python logic: score = int((passed / total) * 10)
  const passedTests = results.filter(r => r.passed).length;
  const totalTests = testCases.length;
  const codingScore = Math.floor((passedTests / totalTests) * 10); // Max 10 points
  
  return {
    results,
    passedTests,
    totalTests,
    score: codingScore
  };
};

module.exports = { executeCode };