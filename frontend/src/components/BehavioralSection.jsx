import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Mic, Type, Send, Loader, CheckCircle, User, Square, Play } from 'lucide-react';
import { evaluationService } from '../services/api';
import { useSession } from '../context/SessionContext';
import AnimatedEvaluation from './AnimatedEvaluation';

const BehavioralSection = ({ question, questionNumber = 1 }) => {
  const { sessionId, updateScores, updateFeedback } = useSession();
  const [answer, setAnswer] = useState('');
  const [inputMethod, setInputMethod] = useState('Text');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAnimatedEval, setShowAnimatedEval] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(audioBlob);
        setAnswer('Voice recording completed. Click evaluate to analyze your response.');
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };
  
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const handleEvaluate = async () => {
    if (!answer.trim()) return;
    
    setLoading(true);
    setShowAnimatedEval(true);
    
    try {
      // For voice input, we'll use a placeholder text for now
      const textToEvaluate = inputMethod === 'Voice' && audioBlob 
        ? 'Voice response provided (audio analysis not implemented in demo)' 
        : answer;
      
      const result = await evaluationService.evaluateBehavioral(sessionId, question, textToEvaluate);
      setEvaluation(result);
      updateScores({ behav: result.score });
      updateFeedback(result.evaluation);
    } catch (error) {
      console.error('Behavioral evaluation failed:', error);
      alert('Evaluation failed: ' + error.message);
      setShowAnimatedEval(false);
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluationComplete = () => {
    setShowAnimatedEval(false);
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
          className="w-20 h-20 bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
        >
          <MessageSquare className="h-10 w-10 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent mb-3">
          {questionNumber > 1 ? `${5 + questionNumber}️⃣` : '6️⃣'} Behavioral Question {questionNumber > 1 ? questionNumber : ''}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Demonstrate your soft skills and experience
        </p>
      </div>
      
      {/* Question Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 rounded-xl p-6 mb-6 border border-rose-200 dark:border-rose-700"
      >
        <div className="flex items-start space-x-4">
          <User className="h-6 w-6 text-rose-600 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-3">Interview Question</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
              {question}
            </p>
          </div>
        </div>
      </motion.div>
      
      {/* Input Method Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6"
      >
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Response Method</h3>
        <div className="flex flex-wrap gap-4">
          {[
            { value: 'Text', icon: Type, label: 'Text Response' },
            { value: 'Voice', icon: Mic, label: 'Voice Response' }
          ].map((method) => (
            <motion.label
              key={method.value}
              className={`flex items-center space-x-3 p-4 rounded-xl cursor-pointer transition-all duration-300 border-2 min-w-[180px] ${
                inputMethod === method.value
                  ? 'bg-rose-100 dark:bg-rose-900/30 border-rose-300 dark:border-rose-600'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-rose-300 dark:hover:border-rose-500'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <input
                type="radio"
                value={method.value}
                checked={inputMethod === method.value}
                onChange={(e) => setInputMethod(e.target.value)}
                className="sr-only"
              />
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                inputMethod === method.value
                  ? 'border-rose-500 bg-rose-500'
                  : 'border-gray-300 dark:border-gray-500'
              }`}>
                {inputMethod === method.value && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-2 h-2 bg-white rounded-full"
                  />
                )}
              </div>
              <method.icon className={`h-5 w-5 ${
                inputMethod === method.value ? 'text-rose-600' : 'text-gray-500 dark:text-gray-400'
              }`} />
              <span className={`font-medium ${
                inputMethod === method.value 
                  ? 'text-rose-800 dark:text-rose-300' 
                  : 'text-gray-700 dark:text-gray-300'
              }`}>
                {method.label}
              </span>
            </motion.label>
          ))}
        </div>
      </motion.div>
      
      {/* Answer Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-6"
      >
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
          {inputMethod === 'Text' ? (
            <>
              <Type className="h-5 w-5 mr-2 text-rose-600" />
              Your Answer
            </>
          ) : (
            <>
              <Mic className="h-5 w-5 mr-2 text-rose-600" />
              Voice Response
            </>
          )}
        </h3>
        
        {inputMethod === 'Voice' ? (
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-6 text-center">
              <motion.button
                onClick={isRecording ? stopRecording : startRecording}
                className={`inline-flex items-center space-x-3 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
                  isRecording 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                } shadow-lg hover:shadow-xl`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isRecording ? (
                  <>
                    <Square className="h-6 w-6" />
                    <span>Stop Recording</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-6 w-6" />
                    <span>Start Recording</span>
                  </>
                )}
              </motion.button>
              
              {isRecording && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 flex items-center justify-center space-x-2"
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-3 h-3 bg-red-500 rounded-full"
                  ></motion.div>
                  <span className="text-red-600 dark:text-red-400 font-medium">Recording in progress...</span>
                </motion.div>
              )}
              
              {audioBlob && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-green-700 dark:text-green-300 font-medium">Recording completed!</span>
                  </div>
                </motion.div>
              )}
            </div>
            
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Voice recording will appear here, or you can type additional notes..."
              rows={4}
              className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none transition-all duration-300 text-lg leading-relaxed"
            />
          </div>
        ) : (
          <div className="relative">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Share your experience and approach to this situation. Be specific with examples and outcomes..."
              rows={8}
              className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-rose-500 focus:border-transparent resize-none transition-all duration-300 text-lg leading-relaxed"
            />
            <div className="absolute bottom-3 right-3 text-sm text-gray-400 dark:text-gray-500">
              {answer.length} characters
            </div>
          </div>
        )}
      </motion.div>
      
      {/* Submit Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-center mb-6"
      >
        <motion.button 
          onClick={handleEvaluate}
          disabled={loading || !answer.trim()}
          className="inline-flex items-center space-x-3 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {loading ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              <span>Evaluating Response...</span>
            </>
          ) : (
            <>
              <Send className="h-5 w-5" />
              <span>📊 Evaluate My Answer</span>
            </>
          )}
        </motion.button>
      </motion.div>
      
      {/* Animated Evaluation Modal */}
      <AnimatedEvaluation
        evaluation={evaluation?.evaluation}
        score={evaluation?.score}
        isVisible={showAnimatedEval}
        onComplete={handleEvaluationComplete}
      />
      
      {/* Evaluation Results */}
      <AnimatePresence>
        {evaluation && !showAnimatedEval && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-200 dark:border-green-700"
          >
            <div className="flex items-start space-x-4">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <CheckCircle className="h-8 w-8 text-green-600 flex-shrink-0" />
              </motion.div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-green-800 dark:text-green-300 mb-4">
                  AI Evaluation & Feedback
                </h3>
                <div className="bg-white/60 dark:bg-gray-800/60 rounded-lg p-4 border border-green-100 dark:border-green-800">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                    {evaluation.evaluation}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default BehavioralSection;