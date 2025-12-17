import React from 'react';
import { Play, Pause, RotateCcw, Zap, Settings2 } from 'lucide-react';
import { AppState } from '../types';

interface ControlsProps {
  appState: AppState;
  wpm: number;
  onTogglePlay: () => void;
  onReset: () => void;
  onWpmChange: (val: number) => void;
}

const Controls: React.FC<ControlsProps> = ({ 
  appState, 
  wpm, 
  onTogglePlay, 
  onReset,
  onWpmChange 
}) => {
  return (
    <div className="w-full max-w-md mx-auto p-6 bg-surface rounded-2xl border border-zinc-800 shadow-xl space-y-6">
      
      {/* WPM Slider */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm font-medium text-muted">
          <div className="flex items-center gap-2">
            <Zap size={16} />
            <span>Speed</span>
          </div>
          <span className="text-text font-mono bg-zinc-800 px-2 py-1 rounded">{wpm} WPM</span>
        </div>
        <input
          type="range"
          min="100"
          max="1000"
          step="25"
          value={wpm}
          onChange={(e) => onWpmChange(parseInt(e.target.value))}
          className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-red-400 transition-all"
        />
        <div className="flex justify-between text-xs text-zinc-600 font-mono">
          <span>Slow</span>
          <span>Fast</span>
          <span>Superhuman</span>
        </div>
      </div>

      {/* Main Actions */}
      <div className="flex items-center justify-center gap-6">
        <button 
          onClick={onReset}
          className="p-4 rounded-full bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
          aria-label="Reset"
        >
          <RotateCcw size={24} />
        </button>

        <button 
          onClick={onTogglePlay}
          className="p-6 rounded-full bg-primary text-white shadow-lg shadow-red-900/20 hover:bg-red-500 hover:scale-105 active:scale-95 transition-all"
          aria-label={appState === AppState.READING ? "Pause" : "Play"}
        >
          {appState === AppState.READING ? (
            <Pause size={32} fill="currentColor" />
          ) : (
            <Play size={32} fill="currentColor" className="ml-1" />
          )}
        </button>

        <button 
          className="p-4 rounded-full bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors cursor-not-allowed opacity-50"
          aria-label="Settings"
          disabled
        >
          <Settings2 size={24} />
        </button>
      </div>
    </div>
  );
};

export default Controls;