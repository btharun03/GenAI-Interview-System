const axios = require('axios');

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Generate cross-language compatible wrapper
const generateWrapper = (userCode, language, functionName, testCases) => {
  switch (language) {
    case 'Python':
      return `${userCode}

import json

def execute_tests():
    test_cases = ${JSON.stringify(testCases)}
    results = []
    
    for i, test_case in enumerate(test_cases):
        try:
            inputs = test_case['input']
            expected = test_case['expected']
            
            # Handle input normalization
            if isinstance(inputs, list):
                result = ${functionName}(*inputs)
            else:
                result = ${functionName}(inputs)
            
            # Exact JavaScript-style comparison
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
    
    return results

# Execute and output results
results = execute_tests()
print("RESULTS_START")
for result in results:
    print(f"Test {result['testCase']}: {'PASS' if result['passed'] else 'FAIL'} | Expected: {result['expected']} | Got: {result['actual']}")
print("RESULTS_END")
print(json.dumps(results))`;

    case 'Java':
      return `import java.util.*;

${userCode}

public class Main {
    public static void main(String[] args) {
        executeTests();
    }
    
    public static void executeTests() {
        System.out.println("RESULTS_START");
        
        Solution solution = new Solution();
        
        ${testCases.map((tc, i) => {
          const isArrayInput = Array.isArray(tc.input);
          return `
        // Test Case ${i + 1}
        try {
            ${isArrayInput ? 
              `int[] input = {${tc.input.join(', ')}};
               int result = solution.${functionName}(input);` :
              `int result = solution.${functionName}(${tc.input});`}
            
            int expected = ${tc.expected};
            boolean passed = (result == expected);
            
            System.out.println("Test ${i + 1}: " + (passed ? "PASS" : "FAIL") + 
                             " | Expected: " + expected + " | Got: " + result);
            
        } catch (Exception e) {
            System.out.println("Test ${i + 1}: FAIL | Expected: ${tc.expected} | Got: " + e.getMessage());
        }`;
        }).join('')}
        
        System.out.println("RESULTS_END");
        
        // JSON output for parsing
        System.out.print("[");
        boolean first = true;
        
        ${testCases.map((tc, i) => {
          const isArrayInput = Array.isArray(tc.input);
          return `
        if (!first) System.out.print(",");
        first = false;
        
        try {
            ${isArrayInput ? 
              `int[] input${i} = {${tc.input.join(', ')}};
               int result${i} = solution.${functionName}(input${i});` :
              `int result${i} = solution.${functionName}(${tc.input});`}
            
            boolean passed${i} = (result${i} == ${tc.expected});
            
            System.out.print("{\\"testCase\\":" + ${i + 1} + 
                           ",\\"passed\\":" + passed${i} + 
                           ",\\"expected\\":" + ${tc.expected} + 
                           ",\\"actual\\":" + result${i} + 
                           ",\\"status\\":\\"" + (passed${i} ? "Accepted" : "Wrong Answer") + "\\"}");
            
        } catch (Exception e) {
            System.out.print("{\\"testCase\\":" + ${i + 1} + 
                           ",\\"passed\\":false" + 
                           ",\\"expected\\":" + ${tc.expected} + 
                           ",\\"actual\\":\\"" + e.getMessage() + "\\"" + 
                           ",\\"status\\":\\"Runtime Error\\"}");
        }`;
        }).join('')}
        
        System.out.println("]");
    }
}`;

    case 'JavaScript':
      return `${userCode}

function executeTests() {
    const testCases = ${JSON.stringify(testCases)};
    const results = [];
    
    console.log("RESULTS_START");
    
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
            
            console.log(\`Test \${i + 1}: \${passed ? 'PASS' : 'FAIL'} | Expected: \${expected} | Got: \${actual}\`);
            
            results.push({
                testCase: i + 1,
                passed: passed,
                expected: expected,
                actual: actual,
                status: passed ? "Accepted" : "Wrong Answer"
            });
            
        } catch (error) {
            console.log(\`Test \${i + 1}: FAIL | Expected: \${testCase.expected} | Got: \${error.message}\`);
            
            results.push({
                testCase: i + 1,
                passed: false,
                expected: testCase.expected,
                actual: error.message,
                status: "Runtime Error"
            });
        }
    }
    
    console.log("RESULTS_END");
    console.log(JSON.stringify(results));
}

executeTests();`;

    case 'C++':
      return `#include <iostream>
#include <vector>
using namespace std;

${userCode}

int main() {
    cout << "RESULTS_START" << endl;
    
    Solution solution;
    
    ${testCases.map((tc, i) => {
      const isArrayInput = Array.isArray(tc.input);
      return `
    // Test Case ${i + 1}
    try {
        ${isArrayInput ? 
          `vector<int> input${i} = {${tc.input.join(', ')}};
           int result${i} = solution.${functionName}(input${i});` :
          `int result${i} = solution.${functionName}(${tc.input});`}
        
        bool passed${i} = (result${i} == ${tc.expected});
        
        cout << "Test ${i + 1}: " << (passed${i} ? "PASS" : "FAIL") 
             << " | Expected: " << ${tc.expected} << " | Got: " << result${i} << endl;
        
    } catch (...) {
        cout << "Test ${i + 1}: FAIL | Expected: ${tc.expected} | Got: Runtime Error" << endl;
    }`;
    }).join('')}
    
    cout << "RESULTS_END" << endl;
    
    // JSON output for parsing
    cout << "[";
    bool first = true;
    
    ${testCases.map((tc, i) => {
      const isArrayInput = Array.isArray(tc.input);
      return `
    if (!first) cout << ",";
    first = false;
    
    try {
        ${isArrayInput ? 
          `vector<int> input${i} = {${tc.input.join(', ')}};
           int result${i} = solution.${functionName}(input${i});` :
          `int result${i} = solution.${functionName}(${tc.input});`}
        
        bool passed${i} = (result${i} == ${tc.expected});
        
        cout << "{\\"testCase\\":" << ${i + 1} << 
                ",\\"passed\\":" << (passed${i} ? "true" : "false") << 
                ",\\"expected\\":" << ${tc.expected} << 
                ",\\"actual\\":" << result${i} << 
                ",\\"status\\":\\"" << (passed${i} ? "Accepted" : "Wrong Answer") << "\\"}";
        
    } catch (...) {
        cout << "{\\"testCase\\":" << ${i + 1} << 
                ",\\"passed\\":false" << 
                ",\\"expected\\":" << ${tc.expected} << 
                ",\\"actual\\":\\"Runtime Error\\"" << 
                ",\\"status\\":\\"Runtime Error\\"}";
    }`;
    }).join('')}
    
    cout << "]" << endl;
    return 0;
}`;

    default:
      throw new Error(`Unsupported language: ${language}`);
  }
};

// Extract function name with improved detection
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

// Parse results with improved error handling
const parseResults = (stdout, stderr, testCases) => {
  console.log('Raw stdout:', stdout);
  console.log('Raw stderr:', stderr);
  
  // Look for JSON array at the end of output
  const lines = stdout.split('\n');
  let jsonLine = '';
  
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (line.startsWith('[') && line.endsWith(']')) {
      jsonLine = line;
      break;
    }
  }
  
  if (jsonLine) {
    try {
      const results = JSON.parse(jsonLine);
      return results;
    } catch (e) {
      console.error('JSON parse error:', e.message);
    }
  }
  
  // Fallback: create error results
  return testCases.map((_, i) => ({
    testCase: i + 1,
    passed: false,
    expected: testCases[i].expected,
    actual: stderr || 'Execution failed',
    status: 'Runtime Error'
  }));
};

// Main execution function
const executeCode = async (userCode, language, testCases) => {
  console.log('Cross-language execution:', { language, testCount: testCases.length });
  
  if (!JUDGE0_KEY) {
    throw new Error('JUDGE0_KEY environment variable is not set');
  }
  
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }
  
  const functionName = extractFunctionName(userCode, language);
  const wrappedCode = generateWrapper(userCode, language, functionName, testCases);
  
  console.log(`Generated ${language} wrapper (first 500 chars):`, wrappedCode.substring(0, 500));
  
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
    
    const testResults = parseResults(stdout, stderr, testCases);
    const passedTests = testResults.filter(r => r.passed).length;
    const score = Math.floor((passedTests / testCases.length) * 10);
    
    console.log(`${language} Results:`, testResults.map(r => 
      `Test ${r.testCase}: ${r.passed ? 'PASS' : 'FAIL'} (Expected: ${r.expected}, Got: ${r.actual})`
    ).join(', '));
    
    return {
      results: testResults,
      passedTests,
      totalTests: testCases.length,
      score
    };
    
  } catch (error) {
    console.error(`${language} execution error:`, error.message);
    throw new Error(`Execution failed: ${error.message}`);
  }
};

module.exports = { executeCode };