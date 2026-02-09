import React from 'react';
import { TimerSettings } from '@/hooks/useHiitTimer';

interface SettingsPanelProps {
  settings: TimerSettings;
  onUpdate: (newSettings: Partial<TimerSettings>) => void;
  disabled: boolean;
}

const SettingItem = ({ 
  label, 
  value, 
  min, 
  max, 
  step = 1,
  unit = '',
  onChange, 
  disabled 
}: { 
  label: string; 
  value: number; 
  min: number; 
  max: number; 
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
  disabled: boolean;
}) => (
  <div className="flex flex-col gap-3 p-4 bg-slate-900/40 rounded-xl border border-slate-800/50 transition-colors hover:bg-slate-900/60">
    <div className="flex justify-between items-center">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</label>
      <span className="text-sm font-mono font-bold text-white bg-slate-800 px-2 py-1 rounded">
        {value}{unit}
      </span>
    </div>
    
    <div className="flex items-center gap-3">
      <button
        onClick={() => onChange(Math.max(min, value - step))}
        disabled={disabled || value <= min}
        className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-white transition-all active:scale-95"
      >
        -
      </button>
      
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        disabled={disabled}
        className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
      />
      
      <button
        onClick={() => onChange(Math.min(max, value + step))}
        disabled={disabled || value >= max}
        className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-white transition-all active:scale-95"
      >
        +
      </button>
    </div>
  </div>
);

export default function SettingsPanel({ settings, onUpdate, disabled }: SettingsPanelProps) {
  return (
    <div className={`w-full max-w-md transition-all duration-300 ${disabled ? 'opacity-50 grayscale pointer-events-none' : 'opacity-100'}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Work Duration */}
        <SettingItem
          label="Work"
          value={settings.workDuration}
          min={5}
          max={300}
          step={5}
          unit="s"
          onChange={(val) => onUpdate({ workDuration: val })}
          disabled={disabled}
        />

        {/* Rest Duration */}
        <SettingItem
          label="Rest"
          value={settings.restDuration}
          min={5}
          max={300}
          step={5}
          unit="s"
          onChange={(val) => onUpdate({ restDuration: val })}
          disabled={disabled}
        />
        
        {/* Rounds - Full Width on Mobile, but grid handles it */}
        <div className="md:col-span-2">
          <SettingItem
            label="Rounds"
            value={settings.totalRounds}
            min={1}
            max={50}
            onChange={(val) => onUpdate({ totalRounds: val })}
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}
