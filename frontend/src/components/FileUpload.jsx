import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { fileService } from '../services/api';

const FileUpload = ({ onFilesExtracted }) => {
  const [resumeFile, setResumeFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResumeFile(file);
      toast.success('Resume selected!');
    }
  };

  const handleJdChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setJdFile(file);
      toast.success('Job description selected!');
    }
  };

  const handleUpload = async () => {
    if (!resumeFile || !jdFile) {
      toast.error('Please select both resume and job description');
      return;
    }
    
    setLoading(true);
    try {
      console.log('Uploading files:', resumeFile.name, jdFile.name);
      const result = await fileService.uploadFiles(resumeFile, jdFile);
      console.log('Upload result:', result);
      onFilesExtracted(
        result.fullResumeText || result.resumeText, 
        result.fullJdText || result.jdText
      );
      toast.success('Files processed successfully!');
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Upload failed: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-100 dark:border-gray-700 transition-colors duration-300"
    >
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <FileText className="h-8 w-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
          1️⃣ Upload Your Documents
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Upload your resume and the job description to get started with AI-powered interview practice
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Resume Upload */}
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          whileHover={{ 
            scale: 1.05,
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
          }}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20"
        >
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
          >
            <FileText className="h-12 w-12 text-blue-500 mx-auto mb-4" />
          </motion.div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Resume</h3>
          
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleResumeChange}
            className="hidden"
            id="resume-upload"
          />
          
          <motion.label
            htmlFor="resume-upload"
            className="inline-block bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Choose Resume File
          </motion.label>
          
          {resumeFile && (
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700"
            >
              <div className="flex items-center justify-center space-x-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </motion.div>
                <span className="text-green-700 dark:text-green-300 font-medium">{resumeFile.name}</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </motion.div>
          )}
          
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Supports PDF, DOCX, TXT files
          </p>
        </motion.div>
        
        {/* JD Upload */}
        <motion.div 
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          whileHover={{ 
            scale: 1.05,
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
          }}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-purple-400 dark:hover:border-purple-500 transition-all duration-300 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20"
        >
          <motion.div
            animate={{ 
              y: [0, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 2.5,
              repeat: Infinity,
              repeatDelay: 2
            }}
          >
            <FileText className="h-12 w-12 text-purple-500 mx-auto mb-4" />
          </motion.div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Job Description</h3>
          
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleJdChange}
            className="hidden"
            id="jd-upload"
          />
          
          <motion.label
            htmlFor="jd-upload"
            className="inline-block bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Choose JD File
          </motion.label>
          
          {jdFile && (
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700"
            >
              <div className="flex items-center justify-center space-x-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </motion.div>
                <span className="text-green-700 dark:text-green-300 font-medium">{jdFile.name}</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {(jdFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </motion.div>
          )}
          
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Supports PDF, DOCX, TXT files
          </p>
        </motion.div>
      </div>
      
      {resumeFile && jdFile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <motion.button
            onClick={handleUpload}
            disabled={loading}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none inline-flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {loading ? (
              <>
                <Loader className="h-5 w-5 animate-spin" />
                <span>Processing Files...</span>
              </>
            ) : (
              <>
                <Upload className="h-5 w-5" />
                <span>Process Files</span>
              </>
            )}
          </motion.button>
        </motion.div>
      )}
    </motion.section>
  );
};

export default FileUpload;