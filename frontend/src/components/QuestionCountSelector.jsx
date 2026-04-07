import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Brain, Code, MessageCircle, ArrowRight } from 'lucide-react';

const QuestionCountSelector = ({ onGenerate, loading }) => {
  const [counts, setCounts] = useState({
    mcq: 2,
    coding: 1,
    behavioral: 1
  });

  const handleCountChange = (type, value) => {
    const numValue = Math.max(1, Math.min(10, parseInt(value) || 1));
    setCounts(prev => ({
      ...prev,
      [type]: numValue
    }));
  };

  const handleGenerate = () => {
    onGenerate(counts);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700 transition-colors duration-300"
    >
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-20 h-20 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
        >
          <Settings className="h-10 w-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          3️⃣ Customize Your Interview
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Choose how many questions you want for each section
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* MCQ Count */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-200 dark:border-green-700"
        >
          <div className="flex items-center space-x-3 mb-4">
            <Brain className="h-6 w-6 text-green-600" />
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">MCQ Questions</h3>
          </div>
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Count:</label>
            <input
              type="number"
              min="1"
              max="10"
              value={counts.mcq}
              onChange={(e) => handleCountChange('mcq', e.target.value)}
              className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Multiple choice questions (1-10)</p>
        </motion.div>

        {/* Coding Count */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-700"
        >
          <div className="flex items-center space-x-3 mb-4">
            <Code className="h-6 w-6 text-purple-600" />
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Coding Problems</h3>
          </div>
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Count:</label>
            <input
              type="number"
              min="1"
              max="5"
              value={counts.coding}
              onChange={(e) => handleCountChange('coding', e.target.value)}
              className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">LeetCode-style problems (1-5)</p>
        </motion.div>

        {/* Behavioral Count */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-6 border border-orange-200 dark:border-orange-700"
        >
          <div className="flex items-center space-x-3 mb-4">
            <MessageCircle className="h-6 w-6 text-orange-600" />
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Behavioral Questions</h3>
          </div>
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Count:</label>
            <input
              type="number"
              min="1"
              max="10"
              value={counts.behavioral}
              onChange={(e) => handleCountChange('behavioral', e.target.value)}
              className="w-20 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">STAR method questions (1-10)</p>
        </motion.div>
      </div>

      <div className="text-center">
        <motion.button
          onClick={handleGenerate}
          disabled={loading}
          className="group relative inline-flex items-center space-x-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold py-4 px-10 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none overflow-hidden"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          {/* Sparkle effect */}
          <motion.div
            className="absolute inset-0"
            animate={{
              background: [
                "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 80% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
                "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)"
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          
          <div className="relative z-10 flex items-center space-x-4">
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full"></div>
                </motion.div>
                <span className="text-xl">Generating Magic...</span>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <span className="text-2xl">✨</span>
                </motion.div>
              </>
            ) : (
              <>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <span className="text-2xl">🚀</span>
                </motion.div>
                <span className="text-xl">Generate Interview Questions</span>
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight className="h-6 w-6" />
                </motion.div>
              </>
            )}
          </div>
        </motion.button>
        
        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          Total: {counts.mcq + counts.coding + counts.behavioral} questions will be generated
        </div>
      </div>
    </motion.div>
  );
};

export default QuestionCountSelector;