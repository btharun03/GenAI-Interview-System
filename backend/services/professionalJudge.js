const axios = require('axios');

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Normalize input values to language-native types
const normalizeValue = (value, language) => {
  if (typeof value === 'boolean') {
    switch (language) {
      case 'Python': return value ? 'True' : 'False';
      default: return value ? 'true' : 'false';
    }
  }
  return JSON.stringify(value);
};

// Generate professional execution wrapper
const generateExecutionWrapper = (userCode, language, functionName, testCases) => {
  const normalizedTests = testCases.map(tc => ({
    input: tc.input,
    expected: tc.expected
  }));

  switch (language) {
    case 'Python':
      return `${userCode}

import json
import sys

def run_tests():
    test_cases = ${JSON.stringify(normalizedTests)}
    results = []
    
    for i, test_case in enumerate(test_cases):
        try:
            inputs = test_case['input']
            expected = test_case['expected']
            
            # Call user function
            if isinstance(inputs, list):
                if len(inputs) == 1:
                    result = ${functionName}(inputs[0])
                else:
                    result = ${functionName}(*inputs)
            else:
                result = ${functionName}(inputs)
            
            # Normalize boolean comparison
            if isinstance(result, bool) and isinstance(expected, bool):
                passed = result == expected
            elif str(result).lower() in ['true', 'false'] and isinstance(expected, bool):
                passed = (str(result).lower() == 'true') == expected
            else:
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
                "actual": f"Runtime Error: {str(e)}",
                "status": "Runtime Error"
            })
    
    return results

if __name__ == "__main__":
    try:
        results = run_tests()
        print("JUDGE_RESULTS_START")
        print(json.dumps(results))
        print("JUDGE_RESULTS_END")
    except Exception as e:
        print("JUDGE_RESULTS_START")
        print(json.dumps([{"testCase": 1, "passed": False, "expected": "", "actual": f"Compilation Error: {str(e)}", "status": "Compilation Error"}]))
        print("JUDGE_RESULTS_END")`;

    case 'Java':
      return `import java.util.*;
import java.lang.reflect.*;
import com.google.gson.*;

${userCode}

public class Main {
    public static void main(String[] args) {
        try {
            runTests();
        } catch (Exception e) {
            System.out.println("JUDGE_RESULTS_START");
            System.out.println("[{\\"testCase\\": 1, \\"passed\\": false, \\"expected\\": \\"\\", \\"actual\\": \\"Compilation Error: " + e.getMessage() + "\\", \\"status\\": \\"Compilation Error\\"}]");
            System.out.println("JUDGE_RESULTS_END");
        }
    }
    
    public static void runTests() {
        Gson gson = new Gson();
        List<Map<String, Object>> results = new ArrayList<>();
        
        String testCasesJson = ${JSON.stringify(JSON.stringify(normalizedTests))};
        Map<String, Object>[] testCases = gson.fromJson(testCasesJson, Map[].class);
        
        try {
            Solution solution = new Solution();
            Method method = findTargetMethod(solution.getClass(), "${functionName}");
            
            for (int i = 0; i < testCases.length; i++) {
                Map<String, Object> testCase = testCases[i];
                Map<String, Object> result = new HashMap<>();
                
                try {
                    Object input = testCase.get("input");
                    Object expected = testCase.get("expected");
                    
                    Object actual = invokeMethod(method, solution, input);
                    boolean passed = compareResults(actual, expected);
                    
                    result.put("testCase", i + 1);
                    result.put("passed", passed);
                    result.put("expected", expected);
                    result.put("actual", actual);
                    result.put("status", passed ? "Accepted" : "Wrong Answer");
                    
                } catch (Exception e) {
                    result.put("testCase", i + 1);
                    result.put("passed", false);
                    result.put("expected", testCase.get("expected"));
                    result.put("actual", "Runtime Error: " + e.getMessage());
                    result.put("status", "Runtime Error");
                }
                
                results.add(result);
            }
            
        } catch (Exception e) {
            Map<String, Object> errorResult = new HashMap<>();
            errorResult.put("testCase", 1);
            errorResult.put("passed", false);
            errorResult.put("expected", "");
            errorResult.put("actual", "Error: " + e.getMessage());
            errorResult.put("status", "Runtime Error");
            results.add(errorResult);
        }
        
        System.out.println("JUDGE_RESULTS_START");
        System.out.println(gson.toJson(results));
        System.out.println("JUDGE_RESULTS_END");
    }
    
    private static Method findTargetMethod(Class<?> clazz, String methodName) throws NoSuchMethodException {
        for (Method method : clazz.getDeclaredMethods()) {
            if (method.getName().equals(methodName)) {
                return method;
            }
        }
        throw new NoSuchMethodException("Method " + methodName + " not found");
    }
    
    private static Object invokeMethod(Method method, Object instance, Object input) throws Exception {
        if (input instanceof List) {
            List<?> inputList = (List<?>) input;
            if (inputList.size() == 1) {
                return method.invoke(instance, inputList.get(0));
            } else {
                return method.invoke(instance, inputList.toArray());
            }
        } else {
            return method.invoke(instance, input);
        }
    }
    
    private static boolean compareResults(Object actual, Object expected) {
        if (actual == null && expected == null) return true;
        if (actual == null || expected == null) return false;
        
        // Handle boolean normalization
        if (actual instanceof Boolean && expected instanceof Boolean) {
            return actual.equals(expected);
        }
        
        return Objects.deepEquals(actual, expected);
    }
}`;

    case 'JavaScript':
      return `${userCode}

function runTests() {
    const testCases = ${JSON.stringify(normalizedTests)};
    const results = [];
    
    for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        try {
            const inputs = testCase.input;
            const expected = testCase.expected;
            
            let actual;
            if (Array.isArray(inputs)) {
                if (inputs.length === 1) {
                    actual = ${functionName}(inputs[0]);
                } else {
                    actual = ${functionName}(...inputs);
                }
            } else {
                actual = ${functionName}(inputs);
            }
            
            // Normalize boolean comparison
            let passed;
            if (typeof actual === 'boolean' && typeof expected === 'boolean') {
                passed = actual === expected;
            } else {
                passed = JSON.stringify(actual) === JSON.stringify(expected);
            }
            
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
                actual: \`Runtime Error: \${error.message}\`,
                status: "Runtime Error"
            });
        }
    }
    
    return results;
}

try {
    const results = runTests();
    console.log("JUDGE_RESULTS_START");
    console.log(JSON.stringify(results));
    console.log("JUDGE_RESULTS_END");
} catch (error) {
    console.log("JUDGE_RESULTS_START");
    console.log(JSON.stringify([{testCase: 1, passed: false, expected: "", actual: \`Compilation Error: \${error.message}\`, status: "Compilation Error"}]));
    console.log("JUDGE_RESULTS_END");
}`;

    case 'C++':
      return `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

${userCode}

int main() {
    cout << "JUDGE_RESULTS_START" << endl;
    cout << "[";
    
    bool first = true;
    ${normalizedTests.map((tc, i) => `
    if (!first) cout << ",";
    first = false;
    
    try {
        Solution solution;
        auto result = solution.${functionName}(${Array.isArray(tc.input) ? tc.input.map(v => JSON.stringify(v)).join(', ') : JSON.stringify(tc.input)});
        bool passed = (result == ${JSON.stringify(tc.expected)});
        
        cout << "{\\"testCase\\":" << ${i + 1} << ",\\"passed\\":" << (passed ? "true" : "false") 
             << ",\\"expected\\":" << ${JSON.stringify(tc.expected)} 
             << ",\\"actual\\":" << result 
             << ",\\"status\\":\\"" << (passed ? "Accepted" : "Wrong Answer") << "\\"}";
    } catch (...) {
        cout << "{\\"testCase\\":" << ${i + 1} << ",\\"passed\\":false"
             << ",\\"expected\\":" << ${JSON.stringify(tc.expected)} 
             << ",\\"actual\\":\\"Runtime Error\\""
             << ",\\"status\\":\\"Runtime Error\\"}";
    }`).join('')}
    
    cout << "]" << endl;
    cout << "JUDGE_RESULTS_END" << endl;
    return 0;
}`;

    default:
      throw new Error(`Unsupported language: ${language}`);
  }
};

// Extract function name with better detection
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

// Parse results from judge output
const parseJudgeResults = (stdout, stderr, testCases) => {
  const startMarker = 'JUDGE_RESULTS_START';
  const endMarker = 'JUDGE_RESULTS_END';
  
  const startIndex = stdout.indexOf(startMarker);
  const endIndex = stdout.indexOf(endMarker);
  
  if (startIndex === -1 || endIndex === -1) {
    console.error('Judge markers not found in output');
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
    console.error('Failed to parse judge results:', e.message);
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
  console.log('Professional judge executing:', { language, testCount: testCases.length });
  
  if (!JUDGE0_KEY) {
    throw new Error('JUDGE0_KEY environment variable is not set');
  }
  
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }
  
  const functionName = extractFunctionName(userCode, language);
  const wrappedCode = generateExecutionWrapper(userCode, language, functionName, testCases);
  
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
    
    const testResults = parseJudgeResults(stdout, stderr, testCases);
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