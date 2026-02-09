import React from 'react';
import { TimerPhase } from '@/hooks/useHiitTimer';

interface ControlsProps {
  phase: TimerPhase;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export default function Controls({ phase, isRunning, onStart, onPause, onReset }: ControlsProps) {
  const isFinished = phase === 'finished';

  return (
    <div className="flex items-center justify-center gap-6 mt-4">
      <button
        onClick={onReset}
        disabled={phase === 'idle' && !isRunning}
        className={`
          w-14 h-14 rounded-full flex items-center justify-center text-white transition-all duration-300
          ${phase === 'idle' && !isRunning 
            ? 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50' 
            : 'bg-slate-800 hover:bg-slate-700 hover:scale-105 active:scale-95 shadow-lg shadow-black/30'}
        `}
        aria-label="Reset"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
        </svg>
      </button>

      <button
        onClick={isRunning ? onPause : onStart}
        className={`
          w-24 h-24 rounded-full flex items-center justify-center text-white transition-all duration-300 shadow-2xl
          ${isFinished 
            ? 'bg-blue-600 hover:bg-blue-500 hover:scale-105 shadow-blue-500/30' 
            : isRunning
              ? 'bg-amber-500 hover:bg-amber-400 hover:scale-105 shadow-amber-500/30 animate-pulse'
              : 'bg-emerald-600 hover:bg-emerald-500 hover:scale-105 shadow-emerald-500/30'
          }
        `}
      >
        {isFinished ? (
          <span className="font-bold text-lg">NEW</span>
        ) : isRunning ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10 ml-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
