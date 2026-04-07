const axios = require('axios');
const { SignatureParser, SignatureAwareAdapter, TypeConverter } = require('./signatureParser');

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Parse function signature based on language
const parseSignature = (code, language) => {
  switch (language) {
    case 'Python':
      return SignatureParser.parsePython(code);
    case 'Java':
      return SignatureParser.parseJava(code);
    case 'C++':
      return SignatureParser.parseCpp(code);
    case 'JavaScript':
      return SignatureParser.parseJavaScript(code);
    default:
      throw new Error(`Unsupported language: ${language}`);
  }
};

// Generate signature-aware executable program
const generateSignatureAwareProgram = (userCode, language, testCases) => {
  const signature = parseSignature(userCode, language);
  
  if (!signature) {
    throw new Error(`Could not parse ${language} function signature`);
  }
  
  console.log(`Parsed ${language} signature:`, signature);
  
  switch (language) {
    case 'Python':
      return SignatureAwareAdapter.generatePython(userCode, signature, testCases);
    case 'Java':
      return SignatureAwareAdapter.generateJava(userCode, signature, testCases);
    case 'C++':
      return SignatureAwareAdapter.generateCpp(userCode, signature, testCases);
    case 'JavaScript':
      return SignatureAwareAdapter.generateJavaScript(userCode, signature, testCases);
    default:
      throw new Error(`Unsupported language: ${language}`);
  }
};

// Parse Judge-0 output to extract results
const parseJudgeOutput = (stdout, stderr, testCases) => {
  console.log('Judge-0 stdout:', stdout);
  console.log('Judge-0 stderr:', stderr);
  
  const startMarker = 'JUDGE_OUTPUT_START';
  const endMarker = 'JUDGE_OUTPUT_END';
  
  const startIndex = stdout.indexOf(startMarker);
  const endIndex = stdout.indexOf(endMarker);
  
  if (startIndex === -1 || endIndex === -1) {
    console.error('Judge output markers not found');
    return testCases.map((_, i) => ({
      testCase: i + 1,
      passed: false,
      expected: testCases[i].expected,
      actual: stderr || 'Execution failed',
      status: 'Runtime Error'
    }));
  }
  
  const outputSection = stdout.substring(startIndex + startMarker.length, endIndex).trim();
  
  try {
    const results = JSON.parse(outputSection);
    return Array.isArray(results) ? results : [results];
  } catch (e) {
    console.error('Failed to parse judge output:', e.message);
    return testCases.map((_, i) => ({
      testCase: i + 1,
      passed: false,
      expected: testCases[i].expected,
      actual: 'Parse error',
      status: 'Runtime Error'
    }));
  }
};

// Main execution function
const executeCode = async (userCode, language, testCases) => {
  console.log('Signature-aware execution:', { language, testCount: testCases.length });
  
  if (!JUDGE0_KEY) {
    throw new Error('JUDGE0_KEY environment variable is not set');
  }
  
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }
  
  // Generate signature-aware executable program
  const executableProgram = generateSignatureAwareProgram(userCode, language, testCases);
  
  console.log(`Generated ${language} program (first 500 chars):`, executableProgram.substring(0, 500));
  
  const payload = {
    source_code: executableProgram,
    language_id: languageId,
    stdin: '',
    base64_encoded: false
  };
  
  const headers = {
    'X-RapidAPI-Key': JUDGE0_KEY,
    'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  };
  
  try {
    // Submit to Judge-0
    const submitResponse = await axios.post(`${JUDGE0_API_URL}/submissions`, payload, { headers });
    
    if (submitResponse.status !== 201) {
      throw new Error('Judge-0 submission failed');
    }
    
    const token = submitResponse.data.token;
    let result = null;
    
    // Poll for execution results
    for (let attempt = 0; attempt < 15; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const resultResponse = await axios.get(
        `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true`,
        { headers }
      );
      
      result = resultResponse.data;
      
      if (result.status && ![1, 2].includes(result.status.id)) {
        break; // Execution completed
      }
    }
    
    if (!result) {
      throw new Error('Judge-0 execution timeout');
    }
    
    const stdout = result.stdout ? Buffer.from(result.stdout, 'base64').toString() : '';
    const stderr = result.stderr ? Buffer.from(result.stderr, 'base64').toString() : '';
    
    // Parse adapter output
    const testResults = parseJudgeOutput(stdout, stderr, testCases);
    const passedTests = testResults.filter(r => r.passed).length;
    const score = Math.floor((passedTests / testCases.length) * 10);
    
    console.log(`${language} execution completed:`, {
      passed: passedTests,
      total: testCases.length,
      score: score
    });
    
    return {
      results: testResults,
      passedTests,
      totalTests: testCases.length,
      score
    };
    
  } catch (error) {
    console.error(`${language} signature-aware execution error:`, error.message);
    throw new Error(`Execution failed: ${error.message}`);
  }
};

module.exports = { executeCode };