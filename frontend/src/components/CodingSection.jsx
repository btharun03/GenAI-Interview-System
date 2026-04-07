import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, Play, CheckCircle, XCircle, Loader, Terminal, FileCode } from 'lucide-react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { evaluationService } from '../services/api';
import { useSession } from '../context/SessionContext';

const CodingSection = ({ coding, questionNumber = 1 }) => {
  const { sessionId, updateScores } = useSession();
  const [language, setLanguage] = useState('Python');
  const [code, setCode] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const languageExtensions = {
    'Python': python(),
    'C++': cpp(),
    'Java': java(),
    'JavaScript': javascript()
  };

  const getLanguageTemplate = (language, problemTitle = 'solution') => {
    const templates = {
      'Python': `def ${problemTitle}(nums):
    # Your code here
    pass`,
      'C++': `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> ${problemTitle}(vector<int>& nums) {
        // Your code here
        return {};
    }
};`,
      'Java': `class Solution {
    public int[] ${problemTitle}(int[] nums) {
        // Your code here
        return new int[]{};
    }
}`,
      'JavaScript': `function ${problemTitle}(nums) {
    // Your code here
    return [];
}`
    };
    return templates[language] || templates['Python'];
  };

  // Initialize code with function signature from AI
  React.useEffect(() => {
    if (coding.function_signatures && coding.function_signatures[language]) {
      setCode(coding.function_signatures[language]);
    } else if (coding.function_signature && language === 'Python') {
      setCode(coding.function_signature);
    } else {
      const template = getLanguageTemplate(language, coding.title?.toLowerCase().replace(/\s+/g, '') || 'solution');
      setCode(template);
    }
  }, [coding.function_signatures, coding.function_signature, coding.title, language]);

  // Update code when language changes
  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    if (coding.function_signatures && coding.function_signatures[newLanguage]) {
      setCode(coding.function_signatures[newLanguage]);
    } else if (coding.function_signature && newLanguage === 'Python') {
      setCode(coding.function_signature);
    } else {
      const template = getLanguageTemplate(newLanguage, coding.title?.toLowerCase().replace(/\s+/g, '') || 'solution');
      setCode(template);
    }
  };

  const handleRunCode = async () => {
    if (!code.trim()) return;
    
    setLoading(true);
    try {
      const result = await evaluationService.evaluateCoding(
        sessionId,
        code,
        language,
        coding.test_cases
      );
      
      setResults(result);
      updateScores({ coding: result.score });
    } catch (error) {
      console.error('Code execution failed:', error);
      alert('Code execution failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700 transition-colors duration-300"
    >
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-20 h-20 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
        >
          <Code className="h-10 w-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-3">
          {questionNumber > 1 ? `${4 + questionNumber}️⃣` : '5️⃣'} Coding Challenge {questionNumber > 1 ? questionNumber : ''}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Solve programming problems and test your coding skills
        </p>
      </div>
      
      {/* Problem Description */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 mb-6 border border-blue-200 dark:border-blue-700"
      >
        <div className="flex items-start space-x-4">
          <FileCode className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-3">Problem Statement</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4 text-lg">
              {coding.question}
            </p>
            {coding.constraints && (
              <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4 border border-blue-100 dark:border-blue-800">
                <p className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">Constraints:</p>
                <p className="text-gray-600 dark:text-gray-400">{coding.constraints}</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
      
      {/* Sample Test Cases */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6"
      >
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          <Terminal className="h-5 w-5 mr-2 text-green-600" />
          Test Cases
        </h3>
        <div className="grid gap-4">
          {coding.test_cases?.map((testCase, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600"
            >
              <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">Test Case {i + 1}</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Input:</p>
                  <pre className="bg-white dark:bg-gray-800 p-3 rounded border text-sm font-mono text-gray-800 dark:text-gray-200 overflow-x-auto">
                    {JSON.stringify(testCase.input)}
                  </pre>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Expected Output:</p>
                  <pre className="bg-white dark:bg-gray-800 p-3 rounded border text-sm font-mono text-gray-800 dark:text-gray-200 overflow-x-auto">
                    {JSON.stringify(testCase.expected)}
                  </pre>
                </div>
              </div>
            </motion.div>
          )) || (
            <div className="text-gray-500 dark:text-gray-400 text-center py-4">
              No test cases available
            </div>
          )}
        </div>
      </motion.div>
      
      {/* Code Editor */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 flex items-center">
            <Code className="h-5 w-5 mr-2 text-purple-600" />
            Code Editor
          </h3>
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Language:
              <select 
                value={language} 
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="ml-2 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="Python">Python</option>
                <option value="C++">C++</option>
                <option value="Java">Java</option>
                <option value="JavaScript">JavaScript</option>
              </select>
            </label>
          </div>
        </div>
        
        <div className="rounded-xl overflow-hidden border-2 border-gray-300 dark:border-gray-600 shadow-lg">
          <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <span className="text-gray-400 text-sm font-mono">{language.toLowerCase()}.{language === 'Python' ? 'py' : language === 'Java' ? 'java' : language === 'C++' ? 'cpp' : 'js'}</span>
          </div>
          <CodeMirror
            value={code}
            height="350px"
            extensions={[languageExtensions[language]]}
            onChange={(value) => setCode(value)}
            placeholder={coding.function_signature || "Write your code here..."}
            theme="dark"
            className="text-base font-mono"
            basicSetup={{
              lineNumbers: true,
              foldGutter: true,
              dropCursor: false,
              allowMultipleSelections: false,
              indentOnInput: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: true,
              highlightSelectionMatches: false
            }}
          />
        </div>
        
        <div className="mt-4 text-center">
          <motion.button 
            onClick={handleRunCode}
            disabled={loading || !code.trim()}
            className="inline-flex items-center space-x-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {loading ? (
              <>
                <Loader className="h-5 w-5 animate-spin" />
                <span>Running Tests...</span>
              </>
            ) : (
              <>
                <Play className="h-5 w-5" />
                <span>🚀 Run & Test Code</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
      
      {/* Test Results */}
      <AnimatePresence>
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6"
          >
            <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                <Terminal className="h-6 w-6 mr-2 text-green-600" />
                Test Results
              </h3>
              
              <div className="space-y-4 mb-6">
                {results.results.map((result, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`p-4 rounded-lg border-2 ${
                      result.passed 
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700' 
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      {result.passed ? (
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-600" />
                      )}
                      <h4 className={`font-bold text-lg ${
                        result.passed ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'
                      }`}>
                        Test {result.testCase}: {result.passed ? 'PASSED' : 'FAILED'}
                      </h4>
                    </div>
                    
                    {!result.passed && (
                      <div className="ml-9 space-y-2 text-sm">
                        {result.expected && (
                          <p className="text-gray-700 dark:text-gray-300">
                            <span className="font-medium">Expected:</span> <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">{result.expected}</code>
                          </p>
                        )}
                        <p className="text-gray-700 dark:text-gray-300">
                          <span className="font-medium">Got:</span> <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">{result.actual || 'No output'}</code>
                        </p>
                        {result.status && (
                          <p className="text-gray-700 dark:text-gray-300">
                            <span className="font-medium">Status:</span> {result.status}
                          </p>
                        )}
                        {result.stderr && (
                          <div className="mt-2">
                            <p className="font-medium text-red-700 dark:text-red-300 mb-1">Error Details:</p>
                            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-700 max-h-40 overflow-y-auto">
                              <pre className="text-red-800 dark:text-red-300 text-sm whitespace-pre-wrap font-mono break-words">
                                {result.stderr.replace(/[^\x20-\x7E\n\r\t]/g, '').trim() || 'Runtime error occurred during code execution'}
                              </pre>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
              
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.5 }}
                className="text-center"
              >
                <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full font-bold text-lg ${
                  results.passedTests === results.totalTests
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-2 border-green-300 dark:border-green-600'
                    : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-2 border-yellow-300 dark:border-yellow-600'
                }`}>
                  <Terminal className="h-5 w-5" />
                  <span>Score: {results.passedTests}/{results.totalTests} tests passed</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default CodingSection;