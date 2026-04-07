const axios = require('axios');

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Language-specific adapters for Judge-0 execution
class LanguageAdapter {
  
  static generatePythonAdapter(userCode, functionName, testCases) {
    return `# User Solution
${userCode}

# Test Execution Adapter
import json

def main():
    test_cases = ${JSON.stringify(testCases)}
    results = []
    
    for i, test_case in enumerate(test_cases):
        try:
            inputs = test_case['input']
            expected = test_case['expected']
            
            # Call user function with proper input handling
            if isinstance(inputs, list):
                actual = ${functionName}(*inputs)
            else:
                actual = ${functionName}(inputs)
            
            # Boolean normalization for Python
            if isinstance(actual, bool):
                actual = actual  # Keep Python True/False
            
            passed = actual == expected
            
            results.append({
                "testCase": i + 1,
                "passed": passed,
                "expected": expected,
                "actual": actual,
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
    
    # Output results for parsing
    print("JUDGE_OUTPUT_START")
    print(json.dumps(results))
    print("JUDGE_OUTPUT_END")

if __name__ == "__main__":
    main()`;
  }

  static generateJavaAdapter(userCode, functionName, testCases) {
    return `import java.util.*;

// User Solution
${userCode}

// Test Execution Adapter
public class Main {
    public static void main(String[] args) {
        executeTests();
    }
    
    public static void executeTests() {
        Solution solution = new Solution();
        
        System.out.println("JUDGE_OUTPUT_START");
        System.out.print("[");
        
        boolean first = true;
        
        ${testCases.map((tc, i) => {
          const isArrayInput = Array.isArray(tc.input);
          return `
        // Test Case ${i + 1}
        if (!first) System.out.print(",");
        first = false;
        
        try {
            ${isArrayInput ? 
              `int[] input = {${tc.input.join(', ')}};
               Object result = solution.${functionName}(input);` :
              `Object result = solution.${functionName}(${tc.input});`}
            
            Object expected = ${typeof tc.expected === 'boolean' ? tc.expected : tc.expected};
            boolean passed = result.equals(expected);
            
            System.out.print("{\\"testCase\\":" + ${i + 1} + 
                           ",\\"passed\\":" + passed + 
                           ",\\"expected\\":" + expected + 
                           ",\\"actual\\":" + result + 
                           ",\\"status\\":\\"" + (passed ? "Accepted" : "Wrong Answer") + "\\"}");
            
        } catch (Exception e) {
            System.out.print("{\\"testCase\\":" + ${i + 1} + 
                           ",\\"passed\\":false" + 
                           ",\\"expected\\":" + ${typeof tc.expected === 'boolean' ? tc.expected : tc.expected} + 
                           ",\\"actual\\":\\"" + e.getMessage() + "\\"" + 
                           ",\\"status\\":\\"Runtime Error\\"}");
        }`;
        }).join('')}
        
        System.out.println("]");
        System.out.println("JUDGE_OUTPUT_END");
    }
}`;
  }

  static generateCppAdapter(userCode, functionName, testCases) {
    return `#include <iostream>
#include <vector>
#include <string>
using namespace std;

// User Solution
${userCode}

// Test Execution Adapter
int main() {
    Solution solution;
    
    cout << "JUDGE_OUTPUT_START" << endl;
    cout << "[";
    
    bool first = true;
    
    ${testCases.map((tc, i) => {
      const isArrayInput = Array.isArray(tc.input);
      return `
    // Test Case ${i + 1}
    if (!first) cout << ",";
    first = false;
    
    try {
        ${isArrayInput ? 
          `vector<int> input = {${tc.input.join(', ')}};
           auto result = solution.${functionName}(input);` :
          `auto result = solution.${functionName}(${tc.input});`}
        
        auto expected = ${tc.expected};
        bool passed = (result == expected);
        
        cout << "{\\"testCase\\":" << ${i + 1} << 
                ",\\"passed\\":" << (passed ? "true" : "false") << 
                ",\\"expected\\":" << expected << 
                ",\\"actual\\":" << result << 
                ",\\"status\\":\\"" << (passed ? "Accepted" : "Wrong Answer") << "\\"}";
        
    } catch (...) {
        cout << "{\\"testCase\\":" << ${i + 1} << 
                ",\\"passed\\":false" << 
                ",\\"expected\\":" << ${tc.expected} << 
                ",\\"actual\\":\\"Runtime Error\\"" << 
                ",\\"status\\":\\"Runtime Error\\"}";
    }`;
    }).join('')}
    
    cout << "]" << endl;
    cout << "JUDGE_OUTPUT_END" << endl;
    
    return 0;
}`;
  }

  static generateJavaScriptAdapter(userCode, functionName, testCases) {
    return `// User Solution
${userCode}

// Test Execution Adapter
function main() {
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
    
    console.log("JUDGE_OUTPUT_START");
    console.log(JSON.stringify(results));
    console.log("JUDGE_OUTPUT_END");
}

// Execute main function
main();`;
  }
}

// Extract function name from user code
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

// Generate complete executable program for Judge-0
const generateExecutableProgram = (userCode, language, testCases) => {
  const functionName = extractFunctionName(userCode, language);
  
  switch (language) {
    case 'Python':
      return LanguageAdapter.generatePythonAdapter(userCode, functionName, testCases);
    
    case 'Java':
      return LanguageAdapter.generateJavaAdapter(userCode, functionName, testCases);
    
    case 'C++':
      return LanguageAdapter.generateCppAdapter(userCode, functionName, testCases);
    
    case 'JavaScript':
      return LanguageAdapter.generateJavaScriptAdapter(userCode, functionName, testCases);
    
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
  console.log('Adapter-based execution:', { language, testCount: testCases.length });
  
  if (!JUDGE0_KEY) {
    throw new Error('JUDGE0_KEY environment variable is not set');
  }
  
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }
  
  // Generate complete executable program with adapter
  const executableProgram = generateExecutableProgram(userCode, language, testCases);
  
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
    console.error(`${language} adapter execution error:`, error.message);
    throw new Error(`Execution failed: ${error.message}`);
  }
};

module.exports = { executeCode };