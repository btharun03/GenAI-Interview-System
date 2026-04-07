const axios = require('axios');

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_KEY = process.env.JUDGE0_KEY;

const LANGUAGE_IDS = {
  'Python': 71,
  'C++': 54,
  'Java': 62,
  'JavaScript': 63
};

// Signature parser for different languages
class SignatureParser {
  
  static parsePython(code) {
    const match = code.match(/def\s+(\w+)\s*\(([^)]*)\)\s*:/);
    if (!match) return null;
    
    const functionName = match[1];
    const params = match[2].split(',').map(p => p.trim()).filter(p => p);
    
    return {
      functionName,
      paramCount: params.length,
      params: params.map(p => ({ name: p, type: 'auto' }))
    };
  }
  
  static parseJava(code) {
    const match = code.match(/public\s+(\w+)\s+(\w+)\s*\(([^)]*)\)/);
    if (!match) return null;
    
    const returnType = match[1];
    const functionName = match[2];
    const paramStr = match[3].trim();
    
    let params = [];
    if (paramStr) {
      params = paramStr.split(',').map(p => {
        const parts = p.trim().split(/\s+/);
        return {
          type: parts[0],
          name: parts[1]
        };
      });
    }
    
    return {
      functionName,
      returnType,
      paramCount: params.length,
      params
    };
  }
  
  static parseCpp(code) {
    const match = code.match(/(\w+)\s+(\w+)\s*\(([^)]*)\)/);
    if (!match) return null;
    
    const returnType = match[1];
    const functionName = match[2];
    const paramStr = match[3].trim();
    
    let params = [];
    if (paramStr) {
      params = paramStr.split(',').map(p => {
        const trimmed = p.trim();
        const parts = trimmed.split(/\s+/);
        return {
          type: parts.slice(0, -1).join(' '),
          name: parts[parts.length - 1]
        };
      });
    }
    
    return {
      functionName,
      returnType,
      paramCount: params.length,
      params
    };
  }
  
  static parseJavaScript(code) {
    const funcMatch = code.match(/function\s+(\w+)\s*\(([^)]*)\)/);
    const arrowMatch = code.match(/(?:const|let|var)\s+(\w+)\s*=\s*\(([^)]*)\)\s*=>/);
    
    const match = funcMatch || arrowMatch;
    if (!match) return null;
    
    const functionName = match[1];
    const params = match[2].split(',').map(p => p.trim()).filter(p => p);
    
    return {
      functionName,
      paramCount: params.length,
      params: params.map(p => ({ name: p, type: 'auto' }))
    };
  }
}

// Type converter for test inputs
class TypeConverter {
  
  static convertInput(value, targetType, language) {
    if (Array.isArray(value)) {
      switch (language) {
        case 'Python':
          return JSON.stringify(value);
        case 'Java':
          if (targetType && targetType.includes('int')) {
            return `new int[]{${value.join(', ')}}`;
          }
          return `new Object[]{${value.map(v => JSON.stringify(v)).join(', ')}}`;
        case 'C++':
          if (targetType && targetType.includes('vector')) {
            return `{${value.join(', ')}}`;
          }
          return `{${value.join(', ')}}`;
        case 'JavaScript':
          return JSON.stringify(value);
      }
    }
    
    if (typeof value === 'boolean') {
      switch (language) {
        case 'Python':
          return value ? 'True' : 'False';
        default:
          return value ? 'true' : 'false';
      }
    }
    
    return JSON.stringify(value);
  }
}

// Signature-aware adapter generators
class SignatureAwareAdapter {
  
  static generatePython(userCode, signature, testCases) {
    const { functionName, params } = signature;
    
    return `# User Solution
${userCode}

# Signature-Aware Adapter
import json

def main():
    test_cases = ${JSON.stringify(testCases)}
    results = []
    
    for i, test_case in enumerate(test_cases):
        try:
            inputs = test_case['input']
            expected = test_case['expected']
            
            # Call function with exact signature
            ${params.length === 0 ? 
              `actual = ${functionName}()` :
              params.length === 1 ?
                `actual = ${functionName}(inputs)` :
                `actual = ${functionName}(*inputs)`}
            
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
    
    print("JUDGE_OUTPUT_START")
    print(json.dumps(results))
    print("JUDGE_OUTPUT_END")

if __name__ == "__main__":
    main()`;
  }
  
  static generateJava(userCode, signature, testCases) {
    const { functionName, returnType, params } = signature;
    
    return `import java.util.*;

// User Solution
${userCode}

// Signature-Aware Adapter
public class Main {
    public static void main(String[] args) {
        Solution solution = new Solution();
        
        System.out.println("JUDGE_OUTPUT_START");
        System.out.print("[");
        
        boolean first = true;
        
        ${testCases.map((tc, i) => {
          let inputCode = '';
          if (params.length === 0) {
            inputCode = `${returnType} result = solution.${functionName}();`;
          } else if (params.length === 1) {
            const param = params[0];
            const convertedInput = TypeConverter.convertInput(tc.input, param.type, 'Java');
            inputCode = `${returnType} result = solution.${functionName}(${convertedInput});`;
          } else {
            const inputArgs = params.map((param, idx) => {
              const inputValue = Array.isArray(tc.input) ? tc.input[idx] : tc.input;
              return TypeConverter.convertInput(inputValue, param.type, 'Java');
            }).join(', ');
            inputCode = `${returnType} result = solution.${functionName}(${inputArgs});`;
          }
          
          return `
        if (!first) System.out.print(",");
        first = false;
        
        try {
            ${inputCode}
            
            ${returnType} expected = ${TypeConverter.convertInput(tc.expected, returnType, 'Java')};
            boolean passed = result.equals(expected);
            
            System.out.print("{\\"testCase\\":" + ${i + 1} + 
                           ",\\"passed\\":" + passed + 
                           ",\\"expected\\":" + expected + 
                           ",\\"actual\\":" + result + 
                           ",\\"status\\":\\"" + (passed ? "Accepted" : "Wrong Answer") + "\\"}");
            
        } catch (Exception e) {
            System.out.print("{\\"testCase\\":" + ${i + 1} + 
                           ",\\"passed\\":false" + 
                           ",\\"expected\\":" + ${TypeConverter.convertInput(tc.expected, returnType, 'Java')} + 
                           ",\\"actual\\":\\"" + e.getMessage() + "\\"" + 
                           ",\\"status\\":\\"Runtime Error\\"}");
        }`;
        }).join('')}
        
        System.out.println("]");
        System.out.println("JUDGE_OUTPUT_END");
    }
}`;
  }
  
  static generateCpp(userCode, signature, testCases) {
    const { functionName, returnType, params } = signature;
    
    return `#include <iostream>
#include <vector>
#include <string>
using namespace std;

// User Solution
${userCode}

// Signature-Aware Adapter
int main() {
    Solution solution;
    
    cout << "JUDGE_OUTPUT_START" << endl;
    cout << "[";
    
    bool first = true;
    
    ${testCases.map((tc, i) => {
      let inputCode = '';
      if (params.length === 0) {
        inputCode = `auto result = solution.${functionName}();`;
      } else if (params.length === 1) {
        const param = params[0];
        const convertedInput = TypeConverter.convertInput(tc.input, param.type, 'C++');
        if (param.type.includes('vector')) {
          inputCode = `${param.type} input = ${convertedInput};
        auto result = solution.${functionName}(input);`;
        } else {
          inputCode = `auto result = solution.${functionName}(${convertedInput});`;
        }
      } else {
        const inputArgs = params.map((param, idx) => {
          const inputValue = Array.isArray(tc.input) ? tc.input[idx] : tc.input;
          return TypeConverter.convertInput(inputValue, param.type, 'C++');
        }).join(', ');
        inputCode = `auto result = solution.${functionName}(${inputArgs});`;
      }
      
      return `
    if (!first) cout << ",";
    first = false;
    
    try {
        ${inputCode}
        
        auto expected = ${TypeConverter.convertInput(tc.expected, returnType, 'C++')};
        bool passed = (result == expected);
        
        cout << "{\\"testCase\\":" << ${i + 1} << 
                ",\\"passed\\":" << (passed ? "true" : "false") << 
                ",\\"expected\\":" << expected << 
                ",\\"actual\\":" << result << 
                ",\\"status\\":\\"" << (passed ? "Accepted" : "Wrong Answer") << "\\"}";
        
    } catch (...) {
        cout << "{\\"testCase\\":" << ${i + 1} << 
                ",\\"passed\\":false" << 
                ",\\"expected\\":" << ${TypeConverter.convertInput(tc.expected, returnType, 'C++')} << 
                ",\\"actual\\":\\"Runtime Error\\"" << 
                ",\\"status\\":\\"Runtime Error\\"}";
    }`;
    }).join('')}
    
    cout << "]" << endl;
    cout << "JUDGE_OUTPUT_END" << endl;
    
    return 0;
}`;
  }
  
  static generateJavaScript(userCode, signature, testCases) {
    const { functionName, params } = signature;
    
    return `// User Solution
${userCode}

// Signature-Aware Adapter
function main() {
    const testCases = ${JSON.stringify(testCases)};
    const results = [];
    
    for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        try {
            const inputs = testCase.input;
            const expected = testCase.expected;
            
            let actual;
            ${params.length === 0 ? 
              `actual = ${functionName}();` :
              params.length === 1 ?
                `actual = ${functionName}(inputs);` :
                `actual = ${functionName}(...inputs);`}
            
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

main();`;
  }
}

module.exports = { SignatureParser, SignatureAwareAdapter, TypeConverter };