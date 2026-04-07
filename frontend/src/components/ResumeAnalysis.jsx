import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, TrendingUp, Lightbulb, Loader, Target, Sparkles, Award, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { analysisService } from '../services/api';

const ResumeAnalysis = ({ resumeText, jdText, onAnalysisComplete }) => {
  const [matchPct, setMatchPct] = useState(null);
  const [suggestions, setSuggestions] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const matchResult = await analysisService.analyzeMatch(resumeText, jdText);
      setMatchPct(matchResult.matchPct);
      
      const suggestionsResult = await analysisService.getSuggestions(resumeText, jdText);
      setSuggestions(suggestionsResult.suggestions);
      
      toast.success('Analysis completed successfully!');
      
      // Call the completion callback after a short delay
      setTimeout(() => {
        onAnalysisComplete?.();
      }, 2000);
    } catch (error) {
      console.error('Analysis failed:', error);
      toast.error('Analysis failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'from-emerald-400 to-green-500';
    if (score >= 60) return 'from-yellow-400 to-orange-500';
    return 'from-red-400 to-pink-500';
  };

  const getScoreIcon = (score) => {
    if (score >= 80) return Award;
    if (score >= 60) return TrendingUp;
    return AlertTriangle;
  };

  const getScoreMessage = (score) => {
    if (score >= 80) return 'Excellent Match! 🎉';
    if (score >= 60) return 'Good Match 👍';
    return 'Needs Improvement 📈';
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700 overflow-hidden relative transition-colors duration-300"
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full -translate-y-16 translate-x-16 opacity-50"></div>
      
      <div className="relative z-10">
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
            className="w-20 h-20 bg-gradient-to-r from-purple-500 via-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
          >
            <BarChart3 className="h-10 w-10 text-white" />
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-200 dark:to-gray-400 bg-clip-text text-transparent mb-3"
          >
            2️⃣ AI Resume Analysis
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-gray-600 dark:text-gray-400 text-lg"
          >
            Discover how well your resume aligns with job requirements
          </motion.p>
        </div>

        <div className="text-center mb-8">
          <motion.button
            onClick={handleAnalyze}
            disabled={loading}
            className="group relative inline-flex items-center space-x-3 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 hover:from-purple-700 hover:via-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            {loading ? (
              <>
                <Loader className="h-6 w-6 animate-spin" />
                <span className="text-lg">Analyzing Magic...</span>
              </>
            ) : (
              <>
                <Target className="h-6 w-6" />
                <span className="text-lg">🔍 Analyze Resume Match</span>
                <Sparkles className="h-5 w-5 opacity-70" />
              </>
            )}
          </motion.button>
        </div>
        
        <AnimatePresence>
          {matchPct !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -50 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="mb-8"
            >
              <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-600 shadow-inner">
                <h3 className="text-2xl font-bold text-center text-gray-800 dark:text-gray-200 mb-8">
                  Resume ↔ Job Match Score
                </h3>
                
                <div className="flex flex-col items-center space-y-6">
                  {/* Circular Progress */}
                  <div className="relative">
                    <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
                      {/* Background circle */}
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-gray-200 dark:text-gray-600"
                      />
                      {/* Progress circle */}
                      <motion.circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="url(#gradient)"
                        strokeWidth="8"
                        fill="transparent"
                        strokeLinecap="round"
                        className="drop-shadow-sm"
                        initial={{ strokeDasharray: "0 251.2" }}
                        animate={{ strokeDasharray: `${matchPct * 2.512} 251.2` }}
                        transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" className={`stop-color-gradient-${matchPct >= 80 ? 'green' : matchPct >= 60 ? 'yellow' : 'red'}`} />
                          <stop offset="100%" className={`stop-color-gradient-${matchPct >= 80 ? 'green' : matchPct >= 60 ? 'yellow' : 'red'}`} />
                        </linearGradient>
                      </defs>
                    </svg>
                    
                    {/* Score display */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, delay: 1 }}
                        className={`text-6xl font-black bg-gradient-to-r ${getScoreColor(matchPct)} bg-clip-text text-transparent`}
                      >
                        {matchPct}%
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.2 }}
                        className="text-gray-600 dark:text-gray-400 font-medium"
                      >
                        Match Score
                      </motion.div>
                    </div>
                  </div>
                  
                  {/* Score badge */}
                  <motion.div
                    initial={{ scale: 0, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, delay: 1.5 }}
                    className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full bg-gradient-to-r ${getScoreColor(matchPct)} text-white shadow-lg`}
                  >
                    {React.createElement(getScoreIcon(matchPct), { className: "h-6 w-6" })}
                    <span className="font-bold text-lg">{getScoreMessage(matchPct)}</span>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {suggestions && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.3 }}
              className="relative overflow-hidden"
            >
              <div className="bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 dark:from-purple-900/20 dark:via-indigo-900/20 dark:to-blue-900/20 rounded-2xl p-8 border-2 border-purple-200 dark:border-purple-700 shadow-xl">
                {/* Animated decorative elements */}
                <motion.div 
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 10, 0]
                  }}
                  transition={{ 
                    duration: 4, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="absolute top-4 right-4 w-20 h-20 bg-gradient-to-br from-purple-200 to-indigo-200 dark:from-purple-600/30 dark:to-indigo-600/30 rounded-full opacity-20"
                ></motion.div>
                <motion.div 
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, -15, 0]
                  }}
                  transition={{ 
                    duration: 5, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: 1
                  }}
                  className="absolute bottom-4 left-4 w-16 h-16 bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-600/30 dark:to-purple-600/30 rounded-full opacity-20"
                ></motion.div>
                
                <div className="relative z-10">
                  <motion.div 
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center space-x-4 mb-6"
                  >
                    <motion.div 
                      animate={{ rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="w-14 h-14 bg-gradient-to-r from-purple-400 to-indigo-500 dark:from-purple-500 dark:to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg"
                    >
                      <Lightbulb className="h-7 w-7 text-white" />
                    </motion.div>
                    <div>
                      <motion.h3 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="text-2xl font-bold text-gray-800 dark:text-gray-200"
                      >
                        🎯 AI-Powered Suggestions
                      </motion.h3>
                      <motion.p 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="text-purple-700 dark:text-purple-300 font-medium"
                      >
                        Personalized recommendations for your resume
                      </motion.p>
                    </div>
                  </motion.div>
                  
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-purple-200 dark:border-purple-700"
                  >
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1, staggerChildren: 0.1 }}
                      className="space-y-4"
                    >
                      {(() => {
                        const cleanSuggestions = suggestions.replace(/[#+\*\-]{2,}/g, '').replace(/[#+\*]/g, '').trim();
                        const lines = cleanSuggestions.split('\n').filter(line => line.trim());
                        
                        const sections = [];
                        let currentSection = null;
                        
                        lines.forEach(line => {
                          const trimmedLine = line.trim();
                          if (trimmedLine.endsWith(':') || (trimmedLine.length < 50 && !trimmedLine.includes('.'))) {
                            if (currentSection) {
                              sections.push(currentSection);
                            }
                            currentSection = {
                              title: trimmedLine.replace(':', ''),
                              content: []
                            };
                          } else if (currentSection && trimmedLine) {
                            currentSection.content.push(trimmedLine);
                          } else if (trimmedLine && !currentSection) {
                            sections.push({ title: null, content: [trimmedLine] });
                          }
                        });
                        
                        if (currentSection) {
                          sections.push(currentSection);
                        }
                        
                        return sections.map((section, sectionIndex) => (
                          <motion.div
                            key={sectionIndex}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1 + (sectionIndex * 0.15) }}
                            className="mb-8 last:mb-0"
                          >
                            {section.title && (
                              <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 1.1 + (sectionIndex * 0.15) }}
                                className="flex items-center space-x-4 p-5 rounded-2xl bg-gradient-to-r from-purple-100 via-indigo-50 to-blue-100 dark:from-purple-900/30 dark:via-indigo-900/30 dark:to-blue-900/30 border-l-4 border-purple-500 mb-5 shadow-sm hover:shadow-md transition-all duration-300"
                              >
                                <motion.div
                                  animate={{ 
                                    scale: [1, 1.3, 1],
                                    rotate: [0, 180, 360]
                                  }}
                                  transition={{ 
                                    duration: 3, 
                                    repeat: Infinity, 
                                    delay: sectionIndex * 0.5,
                                    ease: "easeInOut"
                                  }}
                                  className="w-4 h-4 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full flex-shrink-0 shadow-lg"
                                ></motion.div>
                                <h4 className="font-bold text-xl text-purple-800 dark:text-purple-200">
                                  {section.title}
                                </h4>
                              </motion.div>
                            )}
                            
                            <div className="space-y-4">
                              {section.content.map((content, contentIndex) => (
                                <motion.div
                                  key={contentIndex}
                                  initial={{ opacity: 0, x: -15 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 1.3 + (sectionIndex * 0.15) + (contentIndex * 0.08) }}
                                  className="group relative p-6 rounded-xl bg-gradient-to-br from-white via-gray-50 to-purple-50/30 dark:from-gray-800 dark:via-gray-750 dark:to-purple-900/10 border-2 border-purple-100 dark:border-purple-800/40 hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                                >
                                  <div className="absolute top-3 right-3 w-2 h-2 bg-purple-400 rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-300"></div>
                                  <p className="text-gray-800 dark:text-gray-200 leading-relaxed text-lg font-medium">
                                    {content}
                                  </p>
                                </motion.div>
                              ))}
                            </div>
                          </motion.div>
                        ));
                      })()}
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
};

export default ResumeAnalysis;