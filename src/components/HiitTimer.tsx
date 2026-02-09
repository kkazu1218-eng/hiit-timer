import React from 'react';
import { useHiitTimer } from '@/hooks/useHiitTimer';
import TimerDisplay from './TimerDisplay';
import SettingsPanel from './SettingsPanel';
import Controls from './Controls';

interface HiitTimerProps {
  initialSettings: {
    workDuration: number;
    restDuration: number;
    totalRounds: number;
  };
}

export default function HiitTimer({ initialSettings }: HiitTimerProps) {
  const {
    phase,
    timeLeft,
    currentRound,
    isRunning,
    settings,
    start,
    pause,
    reset,
    updateSettings,
  } = useHiitTimer(initialSettings);

  // Background gradient based on phase
  const getBackgroundStyle = () => {
    switch (phase) {
      case 'idle': return 'from-slate-900 via-slate-950 to-black';
      case 'work': return 'from-rose-950 via-slate-950 to-black';
      case 'rest': return 'from-emerald-950 via-slate-950 to-black';
      case 'finished': return 'from-blue-950 via-slate-950 to-black';
      default: return 'from-slate-900 to-black';
    }
  };

  return (
    <div className={`w-full min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-1000 bg-gradient-to-br ${getBackgroundStyle()}`}>
      
      {/* Ambience / Glow effects */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-[100%] blur-[120px] opacity-20 pointer-events-none transition-colors duration-1000 
        ${phase === 'work' ? 'bg-rose-600' : phase === 'rest' ? 'bg-emerald-600' : phase === 'finished' ? 'bg-blue-600' : 'bg-transparent'}`} 
      />

      <div className="z-10 w-full max-w-lg flex flex-col items-center gap-8 animate-float">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500 drop-shadow-sm">
            HIIT TIMER PRO
          </h1>
          <p className="text-slate-500 text-sm md:text-base font-medium uppercase tracking-widest">
            Interval Training Assistant
          </p>
        </div>

        {/* Main Card */}
        <div className="w-full glass rounded-3xl p-6 md:p-10 flex flex-col items-center gap-8 border border-white/5 shadow-2xl relative overflow-hidden">
          {/* Active Phase Indicator Line */}
          <div className={`absolute top-0 left-0 w-full h-1 transition-colors duration-500
            ${phase === 'work' ? 'bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.5)]' : 
              phase === 'rest' ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]' : 
              phase === 'finished' ? 'bg-blue-500' : 'bg-transparent'}`} 
          />
          
          <TimerDisplay
            phase={phase}
            timeLeft={timeLeft}
            currentRound={currentRound}
            totalRounds={settings.totalRounds}
            maxDuration={phase === 'work' ? settings.workDuration : phase === 'rest' ? settings.restDuration : 0}
          />

          <Controls
            phase={phase}
            isRunning={isRunning}
            onStart={start}
            onPause={pause}
            onReset={reset}
          />
        </div>

        {/* Settings Panel - Collapsible or Always visible but disabled during run */}
        <div className={`w-full transition-all duration-500 overflow-hidden ${isRunning ? 'opacity-30 scale-95' : 'opacity-100 scale-100'}`}>
          <SettingsPanel
            settings={settings}
            onUpdate={updateSettings}
            disabled={isRunning}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-4 text-xs text-slate-600 font-mono">
        v2.0.0 &bull; FOCUS ON PERFORMANCE
      </footer>
    </div>
  );
}
