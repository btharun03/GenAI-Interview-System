import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Zap, Loader, CheckCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { questionService } from '../services/api';
import QuestionCountSelector from './QuestionCountSelector';

const QuestionGeneration = ({ resumeText, jdText, sessionId, onQuestionsGenerated }) => {
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [showCountSelector, setShowCountSelector] = useState(false);

  const handleGenerateClick = () => {
    setShowCountSelector(true);
  };

  const handleGenerate = async (questionCounts) => {
    setLoading(true);
    try {
      const result = await questionService.generateQuestions(resumeText, jdText, sessionId, questionCounts);
      onQuestionsGenerated(result.pack);
      setGenerated(true);
      setShowCountSelector(false);
      toast.success('🎉 Questions generated successfully!');
    } catch (error) {
      console.error('Question generation failed:', error);
      toast.error('Question generation failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden space-y-8"
    >
      {/* Show Question Count Selector or Generation Button */}
      {!showCountSelector && !generated ? (
        <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-900/20 dark:via-purple-900/20 dark:to-pink-900/20 rounded-2xl shadow-xl p-8 border border-indigo-200 dark:border-indigo-700 transition-colors duration-300">
          {/* Background decorations */}
          <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-to-br from-indigo-200 to-purple-200 dark:from-indigo-600/30 dark:to-purple-600/30 rounded-full -translate-x-20 -translate-y-20 opacity-30"></div>
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-br from-pink-200 to-purple-200 dark:from-pink-600/30 dark:to-purple-600/30 rounded-full translate-x-16 translate-y-16 opacity-30"></div>
          
          <div className="relative z-10 text-center">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-24 h-24 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl"
            >
              <Brain className="h-12 w-12 text-white" />
            </motion.div>
            
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4"
            >
              3️⃣ AI Question Generator
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-gray-600 dark:text-gray-400 text-lg mb-8 max-w-2xl mx-auto"
            >
              Generate personalized interview questions based on your resume and job requirements
            </motion.p>

            <motion.button
              onClick={handleGenerateClick}
              className="group relative inline-flex items-center space-x-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold py-5 px-10 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 overflow-hidden"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="relative z-10 flex items-center space-x-4">
                <Zap className="h-7 w-7" />
                <span className="text-xl">Customize Interview Questions</span>
                <ArrowRight className="h-6 w-6" />
              </div>
            </motion.button>
          </div>
        </div>
      ) : showCountSelector ? (
        <QuestionCountSelector onGenerate={handleGenerate} loading={loading} />
      ) : (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-2xl p-8 border border-emerald-200 dark:border-emerald-700 text-center"
        >
          <CheckCircle className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-300 mb-2">
            Questions Generated Successfully!
          </h3>
          <p className="text-emerald-600 dark:text-emerald-400">
            Your personalized interview is ready. Scroll down to start practicing!
          </p>
        </motion.div>
      )}
    </motion.section>
  );
};

export default QuestionGeneration;