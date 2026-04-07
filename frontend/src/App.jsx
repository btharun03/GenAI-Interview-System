import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { Brain, FileText, Code, MessageSquare, BarChart3, Mail } from 'lucide-react';
import { SessionProvider } from './context/SessionContext';
import { ThemeProvider } from './context/ThemeContext';
import FileUpload from './components/FileUpload';
import ResumeAnalysis from './components/ResumeAnalysis';
import QuestionCountSelector from './components/QuestionCountSelector';
import MCQSection from './components/MCQSection';
import CodingSection from './components/CodingSection';
import BehavioralSection from './components/BehavioralSection';
import ScoreDashboard from './components/ScoreDashboard';
import EmailReport from './components/EmailReport';
import Navigation from './components/Navigation';
import ThemeToggle from './components/ThemeToggle';

function App() {
  const [sessionId] = useState(() => 'session_' + Date.now());
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [pack, setPack] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [showQuestionSelector, setShowQuestionSelector] = useState(false);
  const [questionCounts, setQuestionCounts] = useState({ mcq: 2, coding: 1, behavioral: 1 });
  const [generatingQuestions, setGeneratingQuestions] = useState(false);

  const steps = [
    { id: 'upload', title: 'Upload Files', icon: FileText, completed: resumeText && jdText },
    { id: 'analysis', title: 'Analysis', icon: Brain, completed: false },
    { id: 'questions', title: 'Questions', icon: Code, completed: showQuestionSelector },
    { id: 'practice', title: 'Practice', icon: MessageSquare, completed: !!pack },
    { id: 'results', title: 'Results', icon: BarChart3, completed: false },
  ];

  useEffect(() => {
    if (resumeText && jdText && !showQuestionSelector && !pack) {
      setCurrentStep(1);
    } else if (showQuestionSelector) {
      setCurrentStep(2);
    } else if (pack) {
      setCurrentStep(3);
    }
  }, [resumeText, jdText, showQuestionSelector, pack]);

  const handleAnalysisComplete = () => {
    setShowQuestionSelector(true);
  };

  const handleQuestionGenerate = async (counts) => {
    setGeneratingQuestions(true);
    setQuestionCounts(counts);
    try {
      const { questionService } = await import('./services/api');
      const result = await questionService.generateQuestions(resumeText, jdText, sessionId, counts);
      console.log('Questions received:', result);
      console.log('Pack data:', result.pack);
      console.log('MCQs:', result.pack?.mcqs);
      console.log('Coding:', result.pack?.coding);
      console.log('Behavioral:', result.pack?.behavioural);
      setPack(result.pack);
      setShowQuestionSelector(false);
    } catch (error) {
      console.error('Question generation failed:', error);
    } finally {
      setGeneratingQuestions(false);
    }
  };

  return (
    <ThemeProvider>
      <SessionProvider sessionId={sessionId}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
          <Toaster position="top-right" />
        
        {/* Header */}
        <motion.header 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-100 dark:border-gray-700 transition-colors duration-300"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <motion.div 
                className="flex items-center space-x-3"
                whileHover={{ scale: 1.05 }}
              >
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-xl">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Smart Interview Assistant
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 font-medium text-lg tracking-wide">AI-Powered Interview Practice Platform</p>
                </div>
              </motion.div>
              <ThemeToggle />
            </div>
          </div>
        </motion.header>

        {/* Navigation Steps */}
        <Navigation steps={steps} currentStep={currentStep} />

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-8">
            
            {/* File Upload Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <FileUpload 
                onFilesExtracted={(resume, jd) => {
                  setResumeText(resume);
                  setJdText(jd);
                }}
              />
            </motion.div>
            
            {/* Analysis Section */}
            {resumeText && jdText && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <ResumeAnalysis 
                  resumeText={resumeText}
                  jdText={jdText}
                  onAnalysisComplete={handleAnalysisComplete}
                />
              </motion.div>
            )}
            
            {/* Question Count Selector */}
            {showQuestionSelector && !pack && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <QuestionCountSelector 
                  onGenerate={handleQuestionGenerate}
                  loading={generatingQuestions}
                />
              </motion.div>
            )}
            
            {/* Practice Sections */}
            {pack && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="space-y-8"
              >
                {console.log('Rendering pack:', pack)}
                
                <MCQSection 
                  mcqs={pack.mcqs}
                  sessionId={sessionId}
                />
                
                {pack.coding && (Array.isArray(pack.coding) ? pack.coding : [pack.coding]).map((coding, index) => (
                  <CodingSection
                    key={index}
                    coding={coding}
                    questionNumber={index + 1}
                  />
                ))}
                
                {pack.behavioural && (Array.isArray(pack.behavioural) ? pack.behavioural : [pack.behavioural]).map((question, index) => (
                  <BehavioralSection
                    key={index}
                    question={question}
                    questionNumber={index + 1}
                  />
                ))}
                
                <ScoreDashboard sessionId={sessionId} />
                
                <EmailReport sessionId={sessionId} />
              </motion.div>
            )}
            
            {/* Welcome Message */}
            {!resumeText && !jdText && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center py-16"
              >
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-12 max-w-2xl mx-auto border border-gray-100 dark:border-gray-700 transition-colors duration-300">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6"
                  >
                    <Brain className="h-10 w-10 text-white" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                    Welcome to Your AI Interview Coach
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
                    Upload your resume and job description to start practicing with 
                    AI-generated questions, coding challenges, and behavioral assessments.
                  </p>
                  <div className="mt-8 flex justify-center">
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-4xl"
                    >
                      👆
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-16 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center text-gray-600 dark:text-gray-400">
              <p>© 2024 Smart Interview Assistant. Powered by AI.</p>
            </div>
          </div>
        </footer>
      </div>
    </SessionProvider>
  </ThemeProvider>
  );
}

export default App;