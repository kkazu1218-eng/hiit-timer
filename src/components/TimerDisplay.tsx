import React from 'react';
import { TimerPhase } from '@/hooks/useHiitTimer';

interface TimerDisplayProps {
  phase: TimerPhase;
  timeLeft: number;
  currentRound: number;
  totalRounds: number;
  maxDuration: number; // For progress calculation
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const getPhaseColor = (phase: TimerPhase) => {
  switch (phase) {
    case 'idle': return 'text-slate-400 stroke-slate-400';
    case 'work': return 'text-rose-500 stroke-rose-500 shadow-rose-500/50';
    case 'rest': return 'text-emerald-400 stroke-emerald-400 shadow-emerald-400/50';
    case 'finished': return 'text-blue-400 stroke-blue-400 shadow-blue-400/50';
    default: return 'text-slate-400 stroke-slate-400';
  }
};

const getPhaseLabel = (phase: TimerPhase) => {
  switch (phase) {
    case 'idle': return 'READY';
    case 'work': return 'WORK';
    case 'rest': return 'REST';
    case 'finished': return 'COMPLETE';
    default: return '';
  }
};

export default function TimerDisplay({ phase, timeLeft, currentRound, totalRounds, maxDuration }: TimerDisplayProps) {
  // SVG Circle calculations
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const progress = maxDuration > 0 ? (timeLeft / maxDuration) : 0;
  const strokeDashoffset = circumference - (progress * circumference);

  const colorClass = getPhaseColor(phase);

  return (
    <div className="relative flex flex-col items-center justify-center p-8">
      {/* Progress Ring */}
      <div className="relative w-80 h-80 flex items-center justify-center">
        {/* Track */}
        <svg className="absolute w-full h-full transform -rotate-90">
          <circle
            cx="160"
            cy="160"
            r={radius}
            className="stroke-slate-800 fill-none"
            strokeWidth="12"
          />
          {/* Indicator */}
          <circle
            cx="160"
            cy="160"
            r={radius}
            className={`fill-none transition-all duration-1000 ease-linear ${colorClass}`}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ filter: phase === 'work' ? 'drop-shadow(0 0 10px rgba(244, 63, 94, 0.5))' : 'none' }}
          />
        </svg>

        {/* Time & Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <span className={`text-6xl font-mono font-bold tabular-nums tracking-tighter transition-colors duration-300 ${phase === 'idle' ? 'text-white' : colorClass.split(' ')[0]}`}>
            {formatTime(timeLeft)}
          </span>
          <span className={`text-2xl font-black uppercase tracking-widest mt-2 transition-colors duration-300 ${colorClass.split(' ')[0]}`}>
            {getPhaseLabel(phase)}
          </span>
        </div>
      </div>

      {/* Rounds Info */}
      <div className="mt-8 flex items-center gap-4 bg-slate-900/50 px-6 py-3 rounded-full border border-slate-800 backdrop-blur-sm">
        <div className="text-xs text-slate-400 uppercase tracking-wider font-bold">Round</div>
        <div className="text-xl font-mono font-bold text-white">
          {phase === 'finished' ? totalRounds : currentRound}
          <span className="text-slate-500 mx-1">/</span>
          <span className="text-slate-500">{totalRounds}</span>
        </div>
      </div>
    </div>
  );
}
