import React from 'react';
import { Recycle, Lightbulb, Scissors, ChevronRight } from 'lucide-react';
import { Suggestion } from '../services/gemini';
import { motion } from 'motion/react';

interface ResultCardProps {
  suggestion: Suggestion;
  index: number;
}

export const ResultCard: React.FC<ResultCardProps> = ({ suggestion, index }) => {
  const getIcon = () => {
    switch (suggestion.type) {
      case 'recycle': return <Recycle className="w-5 h-5" />;
      case 'repurpose': return <Lightbulb className="w-5 h-5" />;
      case 'diy': return <Scissors className="w-5 h-5" />;
    }
  };

  const getColor = () => {
    switch (suggestion.type) {
      case 'recycle': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'repurpose': return 'bg-accent-50 text-accent-700 border-accent-100';
      case 'diy': return 'bg-blue-50 text-blue-700 border-blue-100';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white/80 backdrop-blur-sm rounded-[2rem] p-8 shadow-sm border border-brand-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-6">
        <div className={`p-4 rounded-2xl border ${getColor()} shadow-sm group-hover:scale-110 transition-transform`}>
          {getIcon()}
        </div>
        <span className="text-[10px] uppercase tracking-widest font-bold text-brand-400">
          {suggestion.type}
        </span>
      </div>

      {/* Decorative corner doodle */}
      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <svg width="40" height="40" viewBox="0 0 40 40" className="text-brand-200">
          <path d="M0 0 Q 20 0 20 20 T 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      </div>
      
      <h3 className="text-2xl font-bold mb-3 text-brand-950 serif">{suggestion.title}</h3>
      <p className="text-brand-600 text-sm leading-relaxed mb-8">{suggestion.description}</p>

      {suggestion.materials && suggestion.materials.length > 0 && (
        <div className="mb-6">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-brand-400 mb-3">Materials Needed</h4>
          <div className="flex flex-wrap gap-2">
            {suggestion.materials.map((m, i) => (
              <span key={i} className="px-3 py-1 bg-brand-100 text-brand-700 rounded-full text-[10px] font-bold border border-brand-200/50">
                {m}
              </span>
            ))}
          </div>
        </div>
      )}

      {suggestion.steps && suggestion.steps.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-brand-400 mb-3">Step-by-Step</h4>
          {suggestion.steps.map((step, i) => (
            <div key={i} className="flex gap-4 items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-brand-950 text-white text-[10px] flex items-center justify-center font-bold shadow-sm">
                {i + 1}
              </span>
              <p className="text-sm text-brand-800 leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
