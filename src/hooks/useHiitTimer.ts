import { useReducer, useEffect, useCallback, useRef } from 'react';

// --- Types ---

export type TimerPhase = 'idle' | 'work' | 'rest' | 'finished';

export interface TimerSettings {
  workDuration: number;
  restDuration: number;
  totalRounds: number;
}

interface TimerState {
  phase: TimerPhase;
  timeLeft: number;
  currentRound: number;
  isRunning: boolean;
  settings: TimerSettings;
}

type TimerAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'TICK' }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<TimerSettings> };

// --- Audio Utility ---

class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  init() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.masterGain.gain.value = 0.5;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch (e) {
      console.error("Audio init error:", e);
    }
  }

  // より目立つ音を作成するための汎用メソッド
  playTone(
    freq: number, 
    type: OscillatorType, 
    duration: number, 
    volume: number = 0.5,
    slideFreq: number | null = null
  ) {
    try {
      if (!this.ctx || !this.masterGain) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (slideFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideFreq, this.ctx.currentTime + duration);
      }
      
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.error("Audio playback error:", e);
    }
  }

  // 3, 2, 1... (短く鋭い音)
  playTick() { 
    this.playTone(1000, 'square', 0.1, 0.2); 
  }

  // Phase Complete (0秒時点での完了通知)
  playPhaseComplete() {
    this.playTone(1500, 'square', 0.2, 0.3); 
  }

  // Work Start (高揚感のある上昇音)
  playWorkStart() {
    this.playTone(400, 'sawtooth', 0.4, 0.4, 1200); // 400Hz -> 1200Hz
    setTimeout(() => this.playTone(400, 'sawtooth', 0.4, 0.4, 1200), 100); // Overlay or sequential
  }

  // Rest Start (落ち着く下降音)
  playRestStart() {
    this.playTone(1200, 'sine', 0.6, 0.4, 400); // 1200Hz -> 400Hz (より明確な下降)
  }

  // Finished (ファンファーレ)
  playFinished() { 
    const now = this.ctx?.currentTime || 0;
    this.playTone(523.25, 'triangle', 0.2, 0.5); // C5
    setTimeout(() => this.playTone(659.25, 'triangle', 0.2, 0.5), 200); // E5
    setTimeout(() => this.playTone(783.99, 'triangle', 0.4, 0.5), 400); // G5
    setTimeout(() => this.playTone(1046.50, 'triangle', 0.8, 0.5), 600); // C6
  }
}

// --- Reducer ---

const timerReducer = (state: TimerState, action: TimerAction): TimerState => {
  switch (action.type) {
    case 'START':
      if (state.phase === 'idle' || state.phase === 'finished') {
        return {
          ...state,
          phase: 'work',
          timeLeft: state.settings.workDuration,
          currentRound: 1,
          isRunning: true,
        };
      }
      return { ...state, isRunning: true };

    case 'PAUSE':
      return { ...state, isRunning: false };

    case 'RESET':
      return {
        ...state,
        phase: 'idle',
        timeLeft: state.settings.workDuration,
        currentRound: 1,
        isRunning: false,
      };

    case 'UPDATE_SETTINGS':
      const newSettings = { ...state.settings, ...action.payload };
      if (state.phase === 'idle') {
        return {
          ...state,
          settings: newSettings,
          timeLeft: newSettings.workDuration,
        };
      }
      return { ...state, settings: newSettings };

    case 'TICK':
      if (state.timeLeft > 1) {
        return { ...state, timeLeft: state.timeLeft - 1 };
      }

      // Phase Transition (at 0)
      if (state.phase === 'work') {
        return {
          ...state,
          phase: 'rest',
          timeLeft: state.settings.restDuration,
        };
      } else if (state.phase === 'rest') {
        if (state.currentRound < state.settings.totalRounds) {
          return {
            ...state,
            phase: 'work',
            timeLeft: state.settings.workDuration,
            currentRound: state.currentRound + 1,
          };
        } else {
          return {
            ...state,
            phase: 'finished',
            timeLeft: 0,
            isRunning: false,
          };
        }
      }
      return state;

    default:
      return state;
  }
};

// --- Main Hook ---

export const useHiitTimer = (initialSettings: TimerSettings) => {
  const [state, dispatch] = useReducer(timerReducer, {
    phase: 'idle',
    timeLeft: initialSettings.workDuration,
    currentRound: 1,
    isRunning: false,
    settings: initialSettings,
  });

  const audioRef = useRef<AudioController | null>(null);

  useEffect(() => {
    audioRef.current = new AudioController();
  }, []);

  const start = useCallback(() => {
    audioRef.current?.init();
    dispatch({ type: 'START' });
  }, []);

  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);
  
  const updateSettings = useCallback((newSettings: Partial<TimerSettings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: newSettings });
  }, []);

  // Timer Loop - useEffect with setInterval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (state.isRunning && state.phase !== 'finished') {
      interval = setInterval(() => {
        dispatch({ type: 'TICK' });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [state.isRunning, state.phase]);

  // Sound Effects
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Countdown and Phase Transition sounds
    if (state.isRunning) {
       // Countdown: 3, 2, 1
      if (state.timeLeft <= 3 && state.timeLeft > 0) {
        audio.playTick();
      }
    }
  }, [state.timeLeft, state.isRunning]);

  // Phase transition sounds
  const prevPhaseRef = useRef(state.phase);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (prevPhaseRef.current !== state.phase) {
      if (state.phase === 'work') audio.playWorkStart();
      if (state.phase === 'rest') audio.playRestStart();
      if (state.phase === 'finished') audio.playFinished();
      
      prevPhaseRef.current = state.phase;
    }
  }, [state.phase]);

  return {
    ...state,
    start,
    pause,
    reset,
    updateSettings,
  };
};
