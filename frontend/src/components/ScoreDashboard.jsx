import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Brain, Code, MessageSquare, Trophy, Target } from 'lucide-react';
import { useSession } from '../context/SessionContext';

const ScoreDashboard = () => {
  const { scores, getTotalScore } = useSession();

  const scoreItems = [
    {
      title: 'MCQ Score',
      score: scores.mcq,
      maxScore: 10,
      icon: Brain,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20',
      borderColor: 'border-green-200 dark:border-green-700'
    },
    {
      title: 'Coding Score',
      score: scores.coding,
      maxScore: 30,
      icon: Code,
      color: 'from-purple-500 to-indigo-500',
      bgColor: 'from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20',
      borderColor: 'border-purple-200 dark:border-purple-700'
    },
    {
      title: 'Behavioral Score',
      score: scores.behav,
      maxScore: 30,
      icon: MessageSquare,
      color: 'from-pink-500 to-rose-500',
      bgColor: 'from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20',
      borderColor: 'border-pink-200 dark:border-pink-700'
    }
  ];

  const totalScore = getTotalScore();
  const totalPercentage = Math.round((totalScore / 70) * 100);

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
          className="w-20 h-20 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
        >
          <BarChart3 className="h-10 w-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent mb-3">
          📊 Live Score Dashboard
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Track your performance across all sections
        </p>
      </div>

      {/* Individual Scores */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {scoreItems.map((item, index) => {
          const percentage = Math.round((item.score / item.maxScore) * 100);
          
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br ${item.bgColor} rounded-xl p-6 border-2 ${item.borderColor} hover:shadow-lg transition-all duration-300`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${item.color} rounded-xl flex items-center justify-center shadow-lg`}>
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                    {item.score}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    / {item.maxScore}
                  </div>
                </div>
              </div>
              
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                {item.title}
              </h3>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 mb-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                  className={`h-3 bg-gradient-to-r ${item.color} rounded-full shadow-sm`}
                ></motion.div>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">{percentage}%</span>
                <span className={`font-medium ${
                  percentage >= 80 ? 'text-green-600 dark:text-green-400' :
                  percentage >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                  'text-red-600 dark:text-red-400'
                }`}>
                  {percentage >= 80 ? 'Excellent' : percentage >= 60 ? 'Good' : 'Needs Work'}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Total Score */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 dark:from-yellow-900/20 dark:via-orange-900/20 dark:to-red-900/20 rounded-2xl p-8 border-2 border-yellow-200 dark:border-yellow-700 text-center"
      >
        <div className="flex items-center justify-center mb-6">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg mr-4"
          >
            <Trophy className="h-8 w-8 text-white" />
          </motion.div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-1">
              Overall Performance
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Your total interview score
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center space-x-8 mb-6">
          <div className="text-center">
            <div className="text-5xl font-black bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent mb-2">
              {totalScore}
            </div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">
              Total Points
            </div>
          </div>
          
          <div className="w-px h-16 bg-gray-300 dark:bg-gray-600"></div>
          
          <div className="text-center">
            <div className="text-5xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              {totalPercentage}%
            </div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">
              Success Rate
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-4 mb-4">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${totalPercentage}%` }}
            transition={{ duration: 2, delay: 1 }}
            className="h-4 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 rounded-full shadow-lg"
          ></motion.div>
        </div>

        <div className={`inline-flex items-center space-x-2 px-6 py-3 rounded-full font-bold text-lg ${
          totalPercentage >= 80 
            ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-2 border-green-300 dark:border-green-600'
            : totalPercentage >= 60
            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-2 border-yellow-300 dark:border-yellow-600'
            : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-2 border-red-300 dark:border-red-600'
        }`}>
          <Target className="h-5 w-5" />
          <span>
            {totalPercentage >= 80 ? 'Outstanding Performance! 🏆' :
             totalPercentage >= 60 ? 'Good Performance! 👍' :
             'Keep Practicing! 💪'}
          </span>
        </div>
      </motion.div>
    </motion.section>
  );
};

export default ScoreDashboard;