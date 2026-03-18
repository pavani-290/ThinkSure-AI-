import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../utils/cn';

interface BreakdownCardProps {
  label: string;
  score: number;
  icon: React.ReactNode;
  delay?: number;
}

export const BreakdownCard: React.FC<BreakdownCardProps> = ({ label, score, icon, delay = 0 }) => {
  const getColor = (s: number) => {
    if (s >= 80) return 'text-green-500 bg-green-500/10 border-green-500/20';
    if (s >= 50) return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
    return 'text-red-500 bg-red-500/10 border-red-500/20';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, backgroundColor: "rgba(255,255,255,0.08)" }}
      transition={{ delay, duration: 0.5 }}
      className={cn(
        "p-4 rounded-2xl border backdrop-blur-md bg-white/5 flex flex-col items-center justify-between transition-colors",
        getColor(score)
      )}
    >
      <div className="p-3 rounded-full bg-white/10 mb-3">
        {icon}
      </div>
      <span className="text-xs font-medium text-white/60 mb-1">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-white">{score}</span>
        <span className="text-[10px] text-white/40">/100</span>
      </div>
      <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
        <motion.div
          className={cn("h-full", score >= 80 ? "bg-green-500" : score >= 50 ? "bg-orange-500" : "bg-red-500")}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ delay: delay + 0.5, duration: 1 }}
        />
      </div>
    </motion.div>
  );
};
