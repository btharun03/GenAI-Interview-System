const axios = require('axios');

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Generate execution wrapper for each language
const generateWrapper = (userCode, language, functionName, testCases) => {
  switch (language) {
    case 'Python':
      return `${userCode}

import json
import sys
import ast

# Test execution
results = []
test_cases = ${JSON.stringify(testCases)}

for i, test_case in enumerate(test_cases):
    try:
        inputs = test_case['input']
        expected = test_case['expected']
        
        # Parse input - handle both string and actual array formats
        if isinstance(inputs, str):
            # Convert string like '[3,0,1]' to actual list [3,0,1]
            try:
                parsed_input = ast.literal_eval(inputs)
            except:
                parsed_input = inputs
        else:
            parsed_input = inputs
        
        # Call user function with parsed inputs
        if isinstance(parsed_input, list) and len(parsed_input) == 1:
            result = ${functionName}(parsed_input[0])
        elif isinstance(parsed_input, list):
            result = ${functionName}(parsed_input)
        else:
            result = ${functionName}(parsed_input)
        
        # Compare result
        passed = result == expected
        results.append({
            "test": i + 1,
            "passed": passed,
            "expected": expected,
            "actual": result
        })
    except Exception as e:
        results.append({
            "test": i + 1,
            "passed": False,
            "expected": test_case['expected'],
            "actual": f"Error: {str(e)}"
        })

print(json.dumps(results))`;

    case 'Java':
      return `import java.util.*;

${userCode}

public class Main {
    public static void main(String[] args) {
        try {
            Solution solution = new Solution();
            System.out.print("[");
            boolean first = true;
            
            ${testCases.map((tc, i) => {
              // Handle string input like '[3,0,1]' or array input [3,0,1]
              let inputStr = typeof tc.input === 'string' ? tc.input : JSON.stringify(tc.input);
              // Remove brackets and split by comma
              let arrayElements = inputStr.replace(/[\[\]]/g, '').split(',').map(x => x.trim());
              let javaArray = `new int[]{${arrayElements.join(', ')}}`;
              
              return `
            // Test case ${i + 1}
            try {
                if (!first) System.out.print(",");
                int[] input${i} = ${javaArray};
                int result${i} = solution.${functionName}(input${i});
                boolean passed${i} = (result${i} == ${tc.expected});
                System.out.print("{\\"test\\":" + ${i + 1} + ",\\"passed\\":" + passed${i} + ",\\"expected\\":" + ${tc.expected} + ",\\"actual\\":" + result${i} + "}");
                first = false;
            } catch (Exception e${i}) {
                if (!first) System.out.print(",");
                System.out.print("{\\"test\\":" + ${i + 1} + ",\\"passed\\":false,\\"expected\\":" + ${tc.expected} + ",\\"actual\\":\\"Error\\"}");
                first = false;
            }`;
            }).join('')}
            
            System.out.println("]");
        } catch (Exception e) {
            System.out.println("[{\\"test\\":1,\\"passed\\":false,\\"expected\\":\\"\\",\\"actual\\":\\"CompileError\\"}]");
        }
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
            test: i + 1,
            passed: passed,
            expected: expected,
            actual: actual
        });
    } catch (error) {
        results.push({
            test: i + 1,
            passed: false,
            expected: testCase.expected,
            actual: \`Error: \${error.message}\`
        });
    }
}

console.log(JSON.stringify(results));`;

    case 'C++':
      return `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
using namespace std;

${userCode}

int main() {
    vector<string> results;
    
    // Test cases - simplified for C++
    ${testCases.map((tc, i) => `
    try {
        Solution solution;
        auto result = solution.${functionName}(${JSON.stringify(tc.input)});
        bool passed = (result == ${JSON.stringify(tc.expected)});
        cout << "{\\"test\\":" << ${i + 1} << ",\\"passed\\":" << (passed ? "true" : "false") 
             << ",\\"expected\\":" << ${JSON.stringify(tc.expected)} 
             << ",\\"actual\\":" << result << "}" << endl;
    } catch (...) {
        cout << "{\\"test\\":" << ${i + 1} << ",\\"passed\\":false,\\"expected\\":" 
             << ${JSON.stringify(tc.expected)} << ",\\"actual\\":\\"Error\\"}" << endl;
    }`).join('')}
    
    return 0;
}`;

    default:
      throw new Error(`Unsupported language: ${language}`);
  }
};

// Extract function name from user code
const extractFunctionName = (code, language) => {
  switch (language) {
    case 'Python':
      const pythonMatch = code.match(/def\s+(\w+)\s*\(/);
      return pythonMatch ? pythonMatch[1] : 'solution';
    
    case 'Java':
      const javaMatch = code.match(/public\s+\w+\s+(\w+)\s*\(/);
      return javaMatch ? javaMatch[1] : 'findMissing';
    
    case 'JavaScript':
      const jsMatch = code.match(/function\s+(\w+)\s*\(|const\s+(\w+)\s*=|let\s+(\w+)\s*=/);
      return jsMatch ? (jsMatch[1] || jsMatch[2] || jsMatch[3]) : 'solution';
    
    case 'C++':
      const cppMatch = code.match(/\w+\s+(\w+)\s*\([^)]*\)\s*{/);
      return cppMatch ? cppMatch[1] : 'solution';
    
    default:
      return 'solution';
  }
};

// Execute code with LeetCode-style wrapper
const executeCode = async (userCode, language, testCases) => {
  console.log('Executing LeetCode-style code:', { language, testCases });
  
  if (!JUDGE0_KEY) {
    throw new Error('JUDGE0_KEY environment variable is not set');
  }
  
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }
  
  // Extract function name and generate wrapper
  const functionName = extractFunctionName(userCode, language);
  const wrappedCode = generateWrapper(userCode, language, functionName, testCases);
  
  console.log('Generated wrapper code:', wrappedCode.substring(0, 200) + '...');
  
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
    // Submit code
    const submitResponse = await axios.post(
      `${JUDGE0_API_URL}/submissions`,
      payload,
      { headers }
    );
    
    if (submitResponse.status === 201) {
      const token = submitResponse.data.token;
      
      // Poll for result
      let result = null;
      for (let attempt = 0; attempt < 15; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const resultResponse = await axios.get(
          `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true`,
          { headers }
        );
        
        result = resultResponse.data;
        
        if (result.status && [1, 2].includes(result.status.id)) {
          continue; // In Queue / Processing
        }
        break;
      }
      
      if (result && result.status) {
        const stdout = result.stdout ? 
          Buffer.from(result.stdout, 'base64').toString().trim() : '';
        const stderr = result.stderr ? 
          Buffer.from(result.stderr, 'base64').toString().trim() : '';
        const compile_output = result.compile_output ? 
          Buffer.from(result.compile_output, 'base64').toString().trim() : '';
        
        console.log('Execution output:', stdout);
        console.log('Execution errors:', stderr);
        console.log('Compile output:', compile_output);
        console.log('Status:', result.status.description);
        
        // Handle compilation errors
        if (result.status.id === 6) {
          const errorMessage = compile_output || stderr || 'Compilation failed';
          return {
            results: [{
              testCase: 1,
              passed: false,
              expected: 'Compilation success',
              actual: errorMessage,
              status: 'Compilation Error'
            }],
            passedTests: 0,
            totalTests: testCases.length,
            score: 0,
            error: errorMessage
          };
        }
        
        // Handle other errors (runtime, timeout, etc.)
        if (result.status.id !== 3) {
          const errorMessage = stderr || compile_output || result.status.description;
          return {
            results: testCases.map((_, i) => ({
              testCase: i + 1,
              passed: false,
              expected: testCases[i].expected,
              actual: errorMessage,
              status: result.status.description
            })),
            passedTests: 0,
            totalTests: testCases.length,
            score: 0,
            error: errorMessage
          };
        }
        // Parse JSON results from wrapper
        let testResults = [];
        try {
          if (stdout.trim()) {
            testResults = JSON.parse(stdout);
          } else {
            throw new Error('Empty output');
          }
        } catch (e) {
          console.error('Failed to parse results:', e.message);
          console.error('Raw stdout:', stdout);
          console.error('Raw stderr:', stderr);
          testResults = testCases.map((_, i) => ({
            test: i + 1,
            passed: false,
            expected: testCases[i].expected,
            actual: stderr || stdout || 'No output'
          }));
        }
        
        // Calculate score
        const passedTests = testResults.filter(r => r.passed).length;
        const totalTests = testCases.length;
        const score = Math.floor((passedTests / totalTests) * 10);
        
        return {
          results: testResults.map(r => ({
            testCase: r.test,
            passed: r.passed,
            expected: r.expected,
            actual: r.actual,
            status: r.passed ? 'Accepted' : 'Wrong Answer'
          })),
          passedTests,
          totalTests,
          score
        };
      } else {
        return {
          results: [{
            testCase: 1,
            passed: false,
            expected: 'Execution success',
            actual: 'Execution timeout',
            status: 'Timeout'
          }],
          passedTests: 0,
          totalTests: testCases.length,
          score: 0,
          error: 'Execution timeout after 15 seconds'
        };
      }
    } else {
      return {
        results: [{
          testCase: 1,
          passed: false,
          expected: 'Successful submission',
          actual: 'Submission failed',
          status: 'Submission Error'
        }],
        passedTests: 0,
        totalTests: testCases.length,
        score: 0,
        error: 'Failed to submit code to Judge0'
      };
    }
  } catch (error) {
    console.error('Execution error:', error.message);
    return {
      results: [{
        testCase: 1,
        passed: false,
        expected: 'No errors',
        actual: error.message,
        status: 'System Error'
      }],
      passedTests: 0,
      totalTests: testCases.length,
      score: 0,
      error: error.message
    };
  }
};

module.exports = { executeCode };