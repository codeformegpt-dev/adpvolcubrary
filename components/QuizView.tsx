
import React, { useState, useMemo, useCallback } from 'react';
import { LearningSet, Word } from '../types';

interface QuizViewProps {
  set: LearningSet;
  onComplete: (result: {
    strategy_used: import('../types').StrategyType;
    total_words: number;
    correct_answers: number;
    accuracy_rate: number;
    avg_response_time_ms: number;
  }) => void;
}

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

const QuizView: React.FC<QuizViewProps> = ({ set, onComplete }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [responseTimes, setResponseTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState(Date.now());
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const currentWord = useMemo(() => set.words[currentWordIndex], [set.words, currentWordIndex]);

  const options = useMemo(() => {
    if (!currentWord) return [];
    const incorrectAnswers = set.words
      .filter(w => w.id !== currentWord.id)
      .map(w => w.hebrew);
    const shuffledIncorrect = shuffleArray(incorrectAnswers).slice(0, 3);
    return shuffleArray([...shuffledIncorrect, currentWord.hebrew]);
  }, [currentWord, set.words]);

  const handleAnswer = useCallback((answer: string) => {
    if (isAnswered) return;

    const endTime = Date.now();
    const currentResponseTime = endTime - startTime;
    setResponseTimes(prev => [...prev, currentResponseTime]);
    setSelectedAnswer(answer);
    setIsAnswered(true);

    const isCorrect = answer === currentWord.hebrew;
    if (isCorrect) {
      setScore(s => s + 1);
    }

    setTimeout(() => {
      if (currentWordIndex < set.words.length - 1) {
        setCurrentWordIndex(i => i + 1);
        setIsAnswered(false);
        setSelectedAnswer(null);
        setStartTime(Date.now());
      } else {
        const totalTime = responseTimes.reduce((a, b) => a + b, 0) + currentResponseTime;
        const avgTime = totalTime / set.words.length;
        const finalScore = score + (isCorrect ? 1 : 0);
        onComplete({
          strategy_used: set.strategy,
          total_words: set.words.length,
          correct_answers: finalScore,
          accuracy_rate: finalScore / set.words.length,
          avg_response_time_ms: Math.round(avgTime),
        });
      }
    }, 1500);
  }, [isAnswered, currentWord, currentWordIndex, set, score, startTime, responseTimes, onComplete]);

  if (!currentWord) {
    return <div>Loading...</div>;
  }

  const getButtonClass = (option: string) => {
    if (!isAnswered) {
      return 'bg-slate-700 hover:bg-slate-600';
    }
    if (option === currentWord.hebrew) {
      return 'bg-green-500';
    }
    if (option === selectedAnswer) {
      return 'bg-red-500';
    }
    return 'bg-slate-700 opacity-50';
  };

  const progress = ((currentWordIndex + 1) / set.words.length) * 100;
  
  return (
    <div className="flex flex-col items-center justify-center flex-grow p-4 w-full max-w-2xl mx-auto animate-fade-in-fast">
      <div className="w-full bg-slate-800 rounded-xl shadow-2xl p-8">
        <div className="mb-8">
            <div className="flex justify-between items-center mb-2 text-slate-400">
                <span className="capitalize">תרגול: {set.title}</span>
                <span>{`${currentWordIndex + 1} / ${set.words.length}`}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2.5">
                <div className="bg-gradient-to-r from-cyan-400 to-teal-500 h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
            </div>
        </div>
        
        <div className="text-center mb-10 min-h-[150px] flex flex-col justify-center bg-slate-900 p-6 rounded-lg">
          <p className="text-slate-400 mb-2 text-lg">מה הפירוש של...</p>
          <h2 className="text-5xl font-bold text-white ltr">{currentWord.english}</h2>
          {currentWord.pos && <p className="text-slate-500 text-md mt-2">({currentWord.pos})</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(option)}
              disabled={isAnswered}
              className={`w-full text-white font-semibold py-4 px-6 rounded-lg text-2xl transition-all duration-300 transform ${isAnswered ? 'cursor-not-allowed' : 'hover:scale-105'} ${getButtonClass(option)}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuizView;
