import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Brain, Target } from 'lucide-react';
import { evaluationService } from '../services/api';
import { useSession } from '../context/SessionContext';

const MCQSection = ({ mcqs }) => {
  const { sessionId, updateScores } = useSession();
  const [selections, setSelections] = useState({});
  const [lockedSelections, setLockedSelections] = useState({});
  const [selList, setSelList] = useState([]);

  useEffect(() => {
    if (Object.keys(selections).length === mcqs.length) {
      evaluateAnswers();
    }
  }, [selections, mcqs.length]);

  const handleSelection = (mcqIndex, selectedOption) => {
    // Lock selection once made - cannot be changed
    if (lockedSelections[mcqIndex]) return;
    
    setSelections(prev => ({
      ...prev,
      [mcqIndex]: selectedOption
    }));
    
    setLockedSelections(prev => ({
      ...prev,
      [mcqIndex]: true
    }));
  };

  const evaluateAnswers = async () => {
    const answers = mcqs.map((mcq, index) => ({
      q: mcq.q,
      opts: mcq.opts,
      selected: selections[index] || ''
    }));

    try {
      const result = await evaluationService.evaluateMCQ(sessionId, answers);
      updateScores({ mcq: result.score });
      setSelList(result.selList);
    } catch (error) {
      console.error('MCQ evaluation failed:', error);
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
          className="w-20 h-20 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
        >
          <Brain className="h-10 w-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-3">
          4️⃣ Multiple Choice Questions
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Test your technical knowledge with AI-generated questions
        </p>
      </div>
      
      <div className="space-y-6">
        {mcqs.map((mcq, idx) => {
          const correctOpt = mcq.opts.find(opt => opt.includes('*')) || mcq.opts[0];
          const answer = correctOpt.replace('*', '').trim();
          const opts = mcq.opts.map(opt => opt.replace('*', '').trim());
          
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-start space-x-4 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm">{idx + 1}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 leading-relaxed">
                    {mcq.q}
                  </h3>
                </div>
              </div>
              
              <div className="ml-12 space-y-3">
                {opts.map((opt, optIdx) => {
                  const isSelected = selections[idx] === opt;
                  const isCorrect = opt === answer;
                  const showResult = Object.keys(selections).length === mcqs.length;
                  
                  return (
                    <motion.label
                      key={optIdx}
                      className={`group flex items-center space-x-3 p-4 rounded-lg transition-all duration-300 ${
                        lockedSelections[idx] ? 'cursor-not-allowed' : 'cursor-pointer'
                      } ${
                        isSelected
                          ? showResult
                            ? isCorrect
                              ? 'bg-green-100 dark:bg-green-900/30 border-2 border-green-300 dark:border-green-600'
                              : 'bg-red-100 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-600'
                            : 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-300 dark:border-blue-600'
                          : lockedSelections[idx]
                            ? 'bg-gray-100 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 opacity-50'
                            : 'bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                      }`}
                      whileHover={!lockedSelections[idx] ? { scale: 1.02 } : {}}
                      whileTap={!lockedSelections[idx] ? { scale: 0.98 } : {}}
                    >
                      <input
                        type="radio"
                        name={`mcq_${idx}`}
                        value={opt}
                        checked={isSelected}
                        onChange={() => handleSelection(idx, opt)}
                        disabled={lockedSelections[idx]}
                        className="sr-only"
                      />
                      
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                        isSelected
                          ? showResult
                            ? isCorrect
                              ? 'border-green-500 bg-green-500'
                              : 'border-red-500 bg-red-500'
                            : 'border-blue-500 bg-blue-500'
                          : 'border-gray-300 dark:border-gray-500 group-hover:border-blue-400'
                      }`}>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 bg-white rounded-full"
                          />
                        )}
                      </div>
                      
                      <span className={`flex-1 text-gray-700 dark:text-gray-300 font-medium ${
                        isSelected ? 'text-gray-800 dark:text-gray-200' : ''
                      }`}>
                        {opt}
                      </span>
                      
                      <AnimatePresence>
                        {showResult && isSelected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                          >
                            {isCorrect ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-500" />
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.label>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
      
      {Object.keys(selections).length === mcqs.length && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 text-center"
        >
          <div className="bg-gradient-to-r from-green-100 to-teal-100 dark:from-green-900/20 dark:to-teal-900/20 rounded-xl p-6 border border-green-200 dark:border-green-700">
            <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-lg font-semibold text-green-800 dark:text-green-300">
              MCQ Section Completed! 🎉
            </p>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
};

export default MCQSection;