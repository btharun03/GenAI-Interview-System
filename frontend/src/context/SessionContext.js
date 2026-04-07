import React, { createContext, useContext, useState, useEffect } from 'react';
import { sessionService } from '../services/api';

const SessionContext = createContext();

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within SessionProvider');
  }
  return context;
};

export const SessionProvider = ({ children, sessionId }) => {
  // Exact Python session_state structure
  const [scores, setScores] = useState({
    mcq: 0,
    coding: 0,
    behav: 0
  });
  const [feedback, setFeedback] = useState('');
  const [pack, setPack] = useState({});

  // Load session data on mount
  useEffect(() => {
    const loadSession = async () => {
      try {
        const sessionData = await sessionService.getSession(sessionId);
        if (sessionData.scores) setScores(sessionData.scores);
        if (sessionData.feedback) setFeedback(sessionData.feedback);
        if (sessionData.pack) setPack(sessionData.pack);
      } catch (error) {
        console.error('Failed to load session:', error);
      }
    };
    
    loadSession();
  }, [sessionId]);

  const updateScores = (newScores) => {
    setScores(prev => ({ ...prev, ...newScores }));
  };

  const updateFeedback = (newFeedback) => {
    setFeedback(newFeedback);
  };

  const updatePack = (newPack) => {
    setPack(newPack);
  };

  const getTotalScore = () => {
    return scores.mcq + scores.coding + scores.behav;
  };

  const value = {
    sessionId,
    scores,
    feedback,
    pack,
    updateScores,
    updateFeedback,
    updatePack,
    getTotalScore
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
};