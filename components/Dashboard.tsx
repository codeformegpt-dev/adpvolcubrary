
import React from 'react';
import { LearningSet, StrategyType } from '../types';
import { STRATEGY_CONFIG } from '../constants';

interface DashboardProps {
  sets: LearningSet[];
  onSelect: (set: LearningSet) => void;
}

const SetCard: React.FC<{ set: LearningSet; onSelect: (set: LearningSet) => void }> = ({ set, onSelect }) => {
  const config = STRATEGY_CONFIG[set.strategy];
  return (
    <button
      onClick={() => onSelect(set)}
      className="bg-slate-800 rounded-xl p-6 flex flex-col items-center text-center transform hover:-translate-y-2 transition-transform duration-300 shadow-lg hover:shadow-cyan-500/20"
    >
      <div className={`text-5xl mb-4 p-4 rounded-full ${config.color}`}>{config.icon}</div>
      <h3 className="text-xl font-bold text-white mb-2 capitalize">{set.title}</h3>
      <p className="text-slate-400 text-sm">{set.words.length} מילים ללמוד</p>
    </button>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ sets, onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center flex-grow text-center p-4 animate-fade-in">
      <header className="mb-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500 mb-2">
          בואו נלמד מילים חדשות
        </h1>
        <p className="text-lg text-slate-300">
          בחר סט מילים כדי להתחיל באימון היומי שלך.
        </p>
      </header>

      {sets.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full mb-12">
            {sets.map((set) => (
            <SetCard key={set.title} set={set} onSelect={onSelect} />
            ))}
        </div>
      ) : (
        <div className="text-slate-400">
            <p>טוען סטים חדשים עבורך...</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
