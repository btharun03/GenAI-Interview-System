import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Send, CheckCircle, Loader, FileText, Download, User } from 'lucide-react';
import { reportService } from '../services/api';
import { useSession } from '../context/SessionContext';

const EmailReport = () => {
  const { sessionId, scores, getTotalScore } = useSession();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSendReport = async () => {
    if (!email.trim()) return;
    
    setLoading(true);
    try {
      await reportService.sendReport(sessionId, email, []);
      setSent(true);
      setTimeout(() => setSent(false), 5000);
    } catch (error) {
      console.error('Send report failed:', error);
      alert('Failed to send report: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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
          className="w-20 h-20 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
        >
          <Mail className="h-10 w-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          📧 Get Your Detailed Report
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Receive a comprehensive analysis of your interview performance
        </p>
      </div>

      {/* Report Preview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 mb-8 border border-blue-200 dark:border-blue-700"
      >
        <div className="flex items-start space-x-4">
          <FileText className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
              📋 What's Included in Your Report
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Detailed score breakdown</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Performance analytics</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Improvement suggestions</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Question-wise analysis</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Behavioral feedback</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700 dark:text-gray-300">Next steps recommendations</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Current Score Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 rounded-xl p-6 mb-8 border border-gray-200 dark:border-gray-600"
      >
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2 text-indigo-600" />
          Your Current Performance
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{scores.mcq}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">MCQ Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{scores.coding}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Coding Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-pink-600">{scores.behav}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Behavioral Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">{getTotalScore()}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Score</div>
          </div>
        </div>
      </motion.div>

      {/* Email Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-6"
      >
        <div>
          <label className="block text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
            📧 Enter Your Email Address
          </label>
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="w-full px-6 py-4 text-lg border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              {email && isValidEmail(email) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                >
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </motion.div>
              )}
            </div>
          </div>
          {email && !isValidEmail(email) && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              Please enter a valid email address
            </p>
          )}
        </div>

        <div className="text-center">
          <motion.button
            onClick={handleSendReport}
            disabled={loading || !email.trim() || !isValidEmail(email)}
            className="inline-flex items-center space-x-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {loading ? (
              <>
                <Loader className="h-6 w-6 animate-spin" />
                <span className="text-lg">Sending Report...</span>
              </>
            ) : (
              <>
                <Send className="h-6 w-6" />
                <span className="text-lg">📤 Send Detailed Report</span>
                <Download className="h-5 w-5 opacity-70" />
              </>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Success Message */}
      <AnimatePresence>
        {sent && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="mt-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border-2 border-green-200 dark:border-green-700 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle className="h-8 w-8 text-white" />
            </motion.div>
            <h3 className="text-xl font-bold text-green-800 dark:text-green-300 mb-2">
              Report Sent Successfully! 🎉
            </h3>
            <p className="text-green-700 dark:text-green-400">
              Your detailed interview report has been sent to <strong>{email}</strong>
            </p>
            <p className="text-sm text-green-600 dark:text-green-500 mt-2">
              Please check your inbox (and spam folder) for the report.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default EmailReport;