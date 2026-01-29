
import React, { useState, useEffect, useCallback } from 'react';
import { StrategyType, Word, UserWeights, LearningSessionRecord, LearningSet } from './types';
import { fetchWords, fetchUserWeights, saveLearningSession, updateUserWeights } from './services/apiService';
import Dashboard from './components/Dashboard';
import FlashcardView from './components/FlashcardView';
import QuizView from './components/QuizView';
import SessionSummary from './components/SessionSummary';
import { useAdaptiveLearning } from './hooks/useAdaptiveLearning';
import { STRATEGY_CONFIG } from './constants';

type View = 'DASHBOARD' | 'FLASHCARDS' | 'QUIZ' | 'SUMMARY';
const SET_SIZE = 10;
const MIN_GROUP_SIZE = 5;

const App: React.FC = () => {
  const [view, setView] = useState<View>('DASHBOARD');
  const [allWords, setAllWords] = useState<Word[]>([]);
  const [userWeights, setUserWeights] = useState<UserWeights | null>(null);
  const [sessionHistory, setSessionHistory] = useState<LearningSessionRecord[]>([]);
  const [dashboardSets, setDashboardSets] = useState<LearningSet[]>([]);
  const [currentSet, setCurrentSet] = useState<LearningSet | null>(null);
  const [lastSessionResult, setLastSessionResult] = useState<LearningSessionRecord | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { getNextStrategies, calculateNewWeights } = useAdaptiveLearning();

  const generateSetsForDashboard = useCallback((strategies: StrategyType[], words: Word[]) => {
      const availableSets: LearningSet[] = [];
      const usedTags = new Set<string>();

      for (const strategy of strategies) {
          const tagKey = {
              [StrategyType.SEMANTIC]: 'semanticTag',
              [StrategyType.PHONETIC]: 'phoneticTag',
              [StrategyType.MORPHOLOGICAL]: 'morphologicalTag',
              [StrategyType.COLLOCATIONS]: 'collocations'
          }[strategy] as keyof Word;

          const wordsByTag = words.reduce((acc, word) => {
              const tagValue = word[tagKey] as string | undefined;
              if (tagValue && tagValue.trim() !== '') {
                  if (!acc[tagValue]) acc[tagValue] = [];
                  acc[tagValue].push(word);
              }
              return acc;
          }, {} as Record<string, Word[]>);

          const validTags = Object.keys(wordsByTag).filter(
              tag => wordsByTag[tag].length >= MIN_GROUP_SIZE && !usedTags.has(tag)
          );

          if (validTags.length > 0) {
              const randomTag = validTags[Math.floor(Math.random() * validTags.length)];
              usedTags.add(randomTag);
              const setWords = [...wordsByTag[randomTag]].sort(() => 0.5 - Math.random()).slice(0, SET_SIZE);
              
              availableSets.push({
                  title: randomTag,
                  words: setWords,
                  strategy: strategy
              });
          }
      }
      return availableSets;
  }, []);

  useEffect(() => {
    const initializeApp = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [fetchedWords, fetchedWeights] = await Promise.all([fetchWords(), fetchUserWeights()]);
        setAllWords(fetchedWords);
        setUserWeights(fetchedWeights);
        
        const recommendedStrategies = getNextStrategies(fetchedWeights, true);
        const newSets = generateSetsForDashboard(recommendedStrategies, fetchedWords);
        setDashboardSets(newSets);

      } catch (err) {
        console.error("Failed to initialize app data:", err);
        setError('אירעה שגיאה בטעינת הנתונים. נסה לרענן את העמוד.');
      } finally {
        setIsLoading(false);
      }
    };
    initializeApp();
  }, [generateSetsForDashboard, getNextStrategies]);

  const handleSetSelect = (set: LearningSet) => {
    setCurrentSet(set);
    setView('FLASHCARDS');
  };
  
  const handleFlashcardsComplete = () => {
      setView('QUIZ');
  };

  const handleSessionComplete = async (result: Omit<LearningSessionRecord, 'id' | 'session_date'| 'user_id'>) => {
    if (!userWeights || !currentSet) return;
    
    try {
        const newSessionRecord = await saveLearningSession(result);
        const newWeights = calculateNewWeights(userWeights, result);
        await updateUserWeights(newWeights);
    
        setSessionHistory(prev => [...prev, newSessionRecord]);
        setUserWeights(newWeights);
        setLastSessionResult(newSessionRecord);
        setView('SUMMARY');
    } catch (err) {
        console.error("Failed to save session:", err);
        setError("שגיאה בשמירת ההתקדמות שלך. אנא נסה שוב.");
        // Revert to dashboard on failure
        setView('DASHBOARD');
    }
  };

  const handleStartNewSession = () => {
    if (userWeights && allWords.length > 0) {
        const recommendedStrategies = getNextStrategies(userWeights, sessionHistory.length === 0);
        const newSets = generateSetsForDashboard(recommendedStrategies, allWords);
        setDashboardSets(newSets);
    }
    setCurrentSet(null);
    setLastSessionResult(null);
    setView('DASHBOARD');
  };
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-500"></div>
        </div>
      );
    }
    if(error) {
        return <div className="flex justify-center items-center h-screen text-red-400 text-xl">{error}</div>;
    }

    switch (view) {
      case 'FLASHCARDS':
        return currentSet && <FlashcardView set={currentSet} onComplete={handleFlashcardsComplete} />;
      case 'QUIZ':
        return currentSet && <QuizView set={currentSet} onComplete={handleSessionComplete} />;
      case 'SUMMARY':
        return lastSessionResult && <SessionSummary result={lastSessionResult} onNext={handleStartNewSession} />;
      case 'DASHBOARD':
      default:
        return <Dashboard sets={dashboardSets} onSelect={handleSetSelect} />;
    }
  };

  return (
    <div className="bg-slate-900 text-white min-h-screen flex flex-col items-center p-4 sm:p-8 transition-colors duration-500">
        <main className="w-full max-w-4xl h-full flex-grow flex flex-col">
            {renderContent()}
        </main>
    </div>
  );
};

export default App;
