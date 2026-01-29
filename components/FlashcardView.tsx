
import React, { useState } from 'react';
import { LearningSet } from '../types';

interface FlashcardViewProps {
  set: LearningSet;
  onComplete: () => void;
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ set, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const currentWord = set.words[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    if (currentIndex < set.words.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };
  
  const progress = ((currentIndex + 1) / set.words.length) * 100;

  return (
    <div className="flex flex-col items-center justify-center flex-grow p-4 w-full max-w-2xl mx-auto animate-fade-in-fast">
        <h1 className="text-3xl font-bold text-cyan-400 mb-2">כרטיסיות: <span className="capitalize">{set.title}</span></h1>
        <p className="text-slate-400 mb-6">לחץ על הכרטיסיה כדי לגלות את הפירוש</p>

        {/* Progress Bar */}
        <div className="w-full bg-slate-700 rounded-full h-2.5 mb-6">
            <div className="bg-gradient-to-r from-cyan-400 to-teal-500 h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
        </div>

        {/* Flashcard */}
        <div className="w-full h-64 perspective-1000">
            <div 
                className={`relative w-full h-full transform-style-preserve-3d transition-transform duration-700 ${isFlipped ? 'rotate-y-180' : ''}`}
                onClick={() => setIsFlipped(!isFlipped)}
            >
                {/* Front */}
                <div className="absolute w-full h-full backface-hidden bg-slate-800 rounded-xl flex flex-col justify-center items-center p-6 cursor-pointer">
                    <p className="text-slate-400 text-lg">מילה באנגלית</p>
                    <h2 className="text-5xl font-bold text-white ltr">{currentWord.english}</h2>
                </div>
                {/* Back */}
                <div className="absolute w-full h-full backface-hidden bg-teal-800 rounded-xl flex flex-col justify-center items-center p-6 cursor-pointer rotate-y-180">
                    <p className="text-teal-200 text-lg">פירוש בעברית</p>
                    <h2 className="text-5xl font-bold text-white">{currentWord.hebrew}</h2>
                </div>
            </div>
        </div>
        
        {/* Navigation */}
        <div className="flex justify-between items-center w-full mt-6">
            <button onClick={handlePrev} disabled={currentIndex === 0} className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg transition-colors">
                הקודם
            </button>
            <span className="text-slate-400">{currentIndex + 1} / {set.words.length}</span>
            <button onClick={handleNext} disabled={currentIndex === set.words.length - 1} className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg transition-colors">
                הבא
            </button>
        </div>

        {currentIndex === set.words.length - 1 && (
             <button
             onClick={onComplete}
             className="w-full sm:w-auto mt-8 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white font-bold py-4 px-10 rounded-lg text-xl transform hover:scale-105 transition-transform duration-300"
           >
             התחל תרגול
           </button>
        )}
    </div>
  );
};

export default FlashcardView;
