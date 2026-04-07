const axios = require('axios');

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Generate simple execution wrapper
const generateWrapper = (userCode, language, functionName, testCases) => {
  switch (language) {
    case 'Python':
      return `${userCode}

import json

test_cases = ${JSON.stringify(testCases)}
results = []

for i, test_case in enumerate(test_cases):
    try:
        inputs = test_case['input']
        expected = test_case['expected']
        
        if isinstance(inputs, list):
            result = ${functionName}(*inputs)
        else:
            result = ${functionName}(inputs)
        
        passed = result == expected
        results.append({
            "testCase": i + 1,
            "passed": passed,
            "expected": expected,
            "actual": result,
            "status": "Accepted" if passed else "Wrong Answer"
        })
        
    except Exception as e:
        results.append({
            "testCase": i + 1,
            "passed": False,
            "expected": test_case['expected'],
            "actual": str(e),
            "status": "Runtime Error"
        })

print("JUDGE_START")
print(json.dumps(results))
print("JUDGE_END")`;

    case 'Java':
      const firstTest = testCases[0];
      const isArrayInput = Array.isArray(firstTest.input);
      
      return `import java.util.*;

${userCode}

public class Main {
    public static void main(String[] args) {
        System.out.println("JUDGE_START");
        System.out.print("[");
        
        Solution solution = new Solution();
        boolean first = true;
        
        ${testCases.map((tc, i) => `
        if (!first) System.out.print(",");
        first = false;
        
        try {
            ${isArrayInput ? 
              `int[] input${i} = {${tc.input.join(', ')}}; 
               int result${i} = solution.${functionName}(input${i});` :
              `int result${i} = solution.${functionName}(${tc.input});`}
            
            boolean passed${i} = (result${i} == ${tc.expected});
            
            System.out.print("{");
            System.out.print("\\"testCase\\":" + ${i + 1} + ",");
            System.out.print("\\"passed\\":" + passed${i} + ",");
            System.out.print("\\"expected\\":" + ${tc.expected} + ",");
            System.out.print("\\"actual\\":" + result${i} + ",");
            System.out.print("\\"status\\":\\"" + (passed${i} ? "Accepted" : "Wrong Answer") + "\\"");
            System.out.print("}");
            
        } catch (Exception e) {
            System.out.print("{");
            System.out.print("\\"testCase\\":" + ${i + 1} + ",");
            System.out.print("\\"passed\\":false,");
            System.out.print("\\"expected\\":" + ${tc.expected} + ",");
            System.out.print("\\"actual\\":\\"" + e.getMessage() + "\\",");
            System.out.print("\\"status\\":\\"Runtime Error\\"");
            System.out.print("}");
        }`).join('')}
        
        System.out.println("]");
        System.out.println("JUDGE_END");
    }
}`;

    case 'JavaScript':
      return `${userCode}

const testCases = ${JSON.stringify(testCases)};
const results = [];

for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    try {
        const inputs = testCase.input;
        const expected = testCase.expected;
        
        let actual;
        if (Array.isArray(inputs)) {
            actual = ${functionName}(...inputs);
        } else {
            actual = ${functionName}(inputs);
        }
        
        const passed = JSON.stringify(actual) === JSON.stringify(expected);
        
        results.push({
            testCase: i + 1,
            passed: passed,
            expected: expected,
            actual: actual,
            status: passed ? "Accepted" : "Wrong Answer"
        });
        
    } catch (error) {
        results.push({
            testCase: i + 1,
            passed: false,
            expected: testCase.expected,
            actual: error.message,
            status: "Runtime Error"
        });
    }
}

console.log("JUDGE_START");
console.log(JSON.stringify(results));
console.log("JUDGE_END");`;

    case 'C++':
      return `#include <iostream>
#include <vector>
using namespace std;

${userCode}

int main() {
    cout << "JUDGE_START" << endl;
    cout << "[";
    
    Solution solution;
    bool first = true;
    
    ${testCases.map((tc, i) => `
    if (!first) cout << ",";
    first = false;
    
    try {
        ${Array.isArray(tc.input) ? 
          `vector<int> input${i} = {${tc.input.join(', ')}};
           int result${i} = solution.${functionName}(input${i});` :
          `int result${i} = solution.${functionName}(${tc.input});`}
        
        bool passed${i} = (result${i} == ${tc.expected});
        
        cout << "{\\"testCase\\":" << ${i + 1} << ",";
        cout << "\\"passed\\":" << (passed${i} ? "true" : "false") << ",";
        cout << "\\"expected\\":" << ${tc.expected} << ",";
        cout << "\\"actual\\":" << result${i} << ",";
        cout << "\\"status\\":\\"" << (passed${i} ? "Accepted" : "Wrong Answer") << "\\"}";
        
    } catch (...) {
        cout << "{\\"testCase\\":" << ${i + 1} << ",";
        cout << "\\"passed\\":false,";
        cout << "\\"expected\\":" << ${tc.expected} << ",";
        cout << "\\"actual\\":\\"Runtime Error\\",";
        cout << "\\"status\\":\\"Runtime Error\\"}";
    }`).join('')}
    
    cout << "]" << endl;
    cout << "JUDGE_END" << endl;
    return 0;
}`;

    default:
      throw new Error(`Unsupported language: ${language}`);
  }
};

// Extract function name
const extractFunctionName = (code, language) => {
  const cleanCode = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').trim();
  
  switch (language) {
    case 'Python':
      const pythonMatch = cleanCode.match(/def\s+(\w+)\s*\(/m);
      return pythonMatch ? pythonMatch[1] : 'solution';
    
    case 'Java':
      const javaMatch = cleanCode.match(/public\s+\w+\s+(\w+)\s*\(/m);
      return javaMatch ? javaMatch[1] : 'solution';
    
    case 'JavaScript':
      const jsMatch = cleanCode.match(/(?:function\s+(\w+)|(?:const|let|var)\s+(\w+)\s*=)/m);
      return jsMatch ? (jsMatch[1] || jsMatch[2]) : 'solution';
    
    case 'C++':
      const cppMatch = cleanCode.match(/\w+\s+(\w+)\s*\([^)]*\)\s*{/m);
      return cppMatch ? cppMatch[1] : 'solution';
    
    default:
      return 'solution';
  }
};

// Parse results from output
const parseResults = (stdout, stderr, testCases) => {
  const startMarker = 'JUDGE_START';
  const endMarker = 'JUDGE_END';
  
  const startIndex = stdout.indexOf(startMarker);
  const endIndex = stdout.indexOf(endMarker);
  
  if (startIndex === -1 || endIndex === -1) {
    return testCases.map((_, i) => ({
      testCase: i + 1,
      passed: false,
      expected: testCases[i].expected,
      actual: stderr || 'Execution failed',
      status: 'Runtime Error'
    }));
  }
  
  const resultsJson = stdout.substring(startIndex + startMarker.length, endIndex).trim();
  
  try {
    return JSON.parse(resultsJson);
  } catch (e) {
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
  console.log('Executing code:', { language, testCount: testCases.length });
  
  if (!JUDGE0_KEY) {
    throw new Error('JUDGE0_KEY environment variable is not set');
  }
  
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }
  
  const functionName = extractFunctionName(userCode, language);
  const wrappedCode = generateWrapper(userCode, language, functionName, testCases);
  
  console.log('Generated code preview:', wrappedCode.substring(0, 300) + '...');
  
  const payload = {
    source_code: wrappedCode,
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
    const submitResponse = await axios.post(`${JUDGE0_API_URL}/submissions`, payload, { headers });
    
    if (submitResponse.status !== 201) {
      throw new Error('Submission failed');
    }
    
    const token = submitResponse.data.token;
    let result = null;
    
    // Poll for results
    for (let attempt = 0; attempt < 15; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const resultResponse = await axios.get(
        `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true`,
        { headers }
      );
      
      result = resultResponse.data;
      
      if (result.status && ![1, 2].includes(result.status.id)) {
        break;
      }
    }
    
    if (!result) {
      throw new Error('Execution timeout');
    }
    
    const stdout = result.stdout ? Buffer.from(result.stdout, 'base64').toString() : '';
    const stderr = result.stderr ? Buffer.from(result.stderr, 'base64').toString() : '';
    
    console.log('Execution stdout:', stdout);
    console.log('Execution stderr:', stderr);
    
    const testResults = parseResults(stdout, stderr, testCases);
    const passedTests = testResults.filter(r => r.passed).length;
    const score = Math.floor((passedTests / testCases.length) * 10);
    
    return {
      results: testResults,
      passedTests,
      totalTests: testCases.length,
      score
    };
    
  } catch (error) {
    console.error('Judge execution error:', error.message);
    throw new Error(`Execution failed: ${error.message}`);
  }
};

module.exports = { executeCode };