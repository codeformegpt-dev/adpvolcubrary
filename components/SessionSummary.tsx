
import React from 'react';
import { LearningSessionRecord } from '../types';

interface SessionSummaryProps {
  result: LearningSessionRecord;
  onNext: () => void;
}

const StatCard: React.FC<{ label: string; value: string | number; color: string }> = ({ label, value, color }) => (
  <div className="bg-slate-800 p-6 rounded-xl text-center shadow-lg">
    <p className="text-slate-400 text-sm mb-1">{label}</p>
    <p className={`text-4xl font-bold ${color}`}>{value}</p>
  </div>
);

const SessionSummary: React.FC<SessionSummaryProps> = ({ result, onNext }) => {
  const accuracyPercentage = (result.accuracy_rate * 100).toFixed(0);
  const accuracyColor = result.accuracy_rate >= 0.8 ? 'text-green-400' : result.accuracy_rate >= 0.5 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="flex flex-col items-center justify-center flex-grow text-center p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-2xl shadow-2xl p-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500 mb-4">
          כל הכבוד!
        </h1>
        <p className="text-lg text-slate-300 mb-8">
          סיימת את התרגול. הנה סיכום התוצאות שלך.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <StatCard label="דיוק" value={`${accuracyPercentage}%`} color={accuracyColor} />
          <StatCard label="תשובות נכונות" value={`${result.correct_answers}/${result.total_words}`} color="text-white" />
          <StatCard label="זמן תגובה ממוצע" value={`${result.avg_response_time_ms}ms`} color="text-white" />
        </div>

        <button
          onClick={onNext}
          className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white font-bold py-4 px-10 rounded-lg text-xl transform hover:scale-105 transition-transform duration-300"
        >
          המשך לסט הבא
        </button>
      </div>
    </div>
  );
};

export default SessionSummary;
