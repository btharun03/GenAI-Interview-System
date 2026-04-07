import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const Navigation = ({ steps, currentStep }) => {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex justify-center">
          <ol className="flex items-center space-x-4 md:space-x-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = step.completed;
              const isPast = index < currentStep;
              
              return (
                <li key={step.id} className="flex items-center">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center"
                  >
                    <div className="flex flex-col items-center">
                      <motion.div
                        className={`
                          flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300
                          ${isActive 
                            ? 'bg-blue-500 border-blue-500 text-white shadow-lg' 
                            : isCompleted || isPast
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
                          }
                        `}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {isCompleted || isPast ? (
                          <Check className="h-6 w-6" />
                        ) : (
                          <Icon className="h-6 w-6" />
                        )}
                      </motion.div>
                      <span className={`
                        mt-2 text-sm font-medium transition-colors duration-300
                        ${isActive 
                          ? 'text-blue-600 dark:text-blue-400' 
                          : isCompleted || isPast
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-gray-500 dark:text-gray-400'
                        }
                      `}>
                        {step.title}
                      </span>
                    </div>
                  </motion.div>
                  
                  {index < steps.length - 1 && (
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: isPast ? 1 : 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="hidden md:block w-16 h-0.5 bg-green-500 ml-4 origin-left"
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </div>
  );
};

export default Navigation;