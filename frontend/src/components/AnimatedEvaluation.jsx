import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles, TrendingUp, Award, CheckCircle, Star, Zap } from 'lucide-react';

const AnimatedEvaluation = ({ evaluation, score, isVisible, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [showScore, setShowScore] = useState(false);

  const steps = [
    { icon: Brain, text: "AI is analyzing your response...", color: "from-blue-500 to-purple-500" },
    { icon: Sparkles, text: "Processing communication patterns...", color: "from-purple-500 to-pink-500" },
    { icon: TrendingUp, text: "Evaluating STAR methodology...", color: "from-pink-500 to-red-500" },
    { icon: Award, text: "Generating personalized feedback...", color: "from-red-500 to-orange-500" }
  ];

  useEffect(() => {
    if (!isVisible) return;

    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          setTimeout(() => {
            typeWriterEffect();
          }, 500);
          return prev;
        }
      });
    }, 800);

    return () => clearInterval(stepInterval);
  }, [isVisible]);

  const typeWriterEffect = () => {
    let index = 0;
    const text = evaluation;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, index));
      index++;
      if (index > text.length) {
        clearInterval(interval);
        setTimeout(() => {
          setShowScore(true);
          setTimeout(() => {
            onComplete && onComplete();
          }, 1000);
        }, 500);
      }
    }, 30);
  };

  const getScoreColor = (score) => {
    if (score >= 8) return "from-green-500 to-emerald-500";
    if (score >= 6) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  const getScoreEmoji = (score) => {
    if (score >= 9) return "🏆";
    if (score >= 8) return "🌟";
    if (score >= 7) return "👏";
    if (score >= 6) return "👍";
    if (score >= 5) return "📈";
    return "💪";
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-6 rounded-t-3xl">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">AI Evaluation in Progress</h2>
                <p className="text-white/80">Analyzing your behavioral response...</p>
              </motion.div>
            </div>

            {/* Processing Steps */}
            <div className="p-6 space-y-4">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ 
                    opacity: currentStep >= index ? 1 : 0.3,
                    x: 0,
                    scale: currentStep === index ? 1.05 : 1
                  }}
                  transition={{ delay: index * 0.1 }}
                  className={`flex items-center space-x-4 p-4 rounded-xl transition-all duration-500 ${
                    currentStep >= index 
                      ? 'bg-gradient-to-r ' + step.color + ' text-white shadow-lg' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  }`}
                >
                  <motion.div
                    animate={currentStep === index ? { rotate: 360 } : {}}
                    transition={{ duration: 1, repeat: currentStep === index ? Infinity : 0 }}
                  >
                    <step.icon className="h-6 w-6" />
                  </motion.div>
                  <span className="font-medium">{step.text}</span>
                  {currentStep > index && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="ml-auto"
                    >
                      <CheckCircle className="h-5 w-5" />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Feedback Display */}
            {displayedText && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 border-t border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Sparkles className="h-6 w-6 text-purple-600" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                    AI Feedback & Analysis
                  </h3>
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                    {displayedText}
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                      className="inline-block w-0.5 h-6 bg-purple-600 ml-1"
                    />
                  </p>
                </div>
              </motion.div>
            )}

            {/* Score Display */}
            <AnimatePresence>
              {showScore && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="p-6 border-t border-gray-200 dark:border-gray-700"
                >
                  <div className="text-center">
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15 }}
                      className={`w-24 h-24 bg-gradient-to-r ${getScoreColor(score)} rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}
                    >
                      <span className="text-3xl font-bold text-white">{score}</span>
                    </motion.div>
                    
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="space-y-2"
                    >
                      <div className="flex items-center justify-center space-x-2">
                        <span className="text-2xl">{getScoreEmoji(score)}</span>
                        <h4 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                          Score: {score}/10
                        </h4>
                      </div>
                      
                      <div className="flex justify-center space-x-1">
                        {[...Array(10)].map((_, i) => (
                          <motion.div
                            key={i}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5 + i * 0.1 }}
                          >
                            <Star 
                              className={`h-6 w-6 ${
                                i < score 
                                  ? 'text-yellow-400 fill-current' 
                                  : 'text-gray-300 dark:text-gray-600'
                              }`} 
                            />
                          </motion.div>
                        ))}
                      </div>
                      
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="text-gray-600 dark:text-gray-400 mt-2"
                      >
                        {score >= 8 ? "Excellent response!" : 
                         score >= 6 ? "Good job! Room for improvement." : 
                         "Keep practicing to improve your score."}
                      </motion.p>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Close Button */}
            {showScore && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="p-6 text-center border-t border-gray-200 dark:border-gray-700"
              >
                <motion.button
                  onClick={onComplete}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="flex items-center space-x-2">
                    <Zap className="h-5 w-5" />
                    <span>Continue Interview</span>
                  </span>
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AnimatedEvaluation;