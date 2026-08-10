import React, { useState, useEffect } from 'react';
import { Play, Pause, ArrowUp, Zap } from 'lucide-react';

interface AutoScrollToolbarProps {
  stageMode: boolean;
}

export const AutoScrollToolbar: React.FC<AutoScrollToolbarProps> = ({ stageMode }) => {
  const [isScrolling, setIsScrolling] = useState(false);
  const [speed, setSpeed] = useState(2); // 1 to 5

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isScrolling) {
      interval = setInterval(() => {
        window.scrollBy({ top: speed, behavior: 'smooth' });
      }, 50);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isScrolling, speed]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`fixed bottom-4 right-4 sm:right-8 z-40 p-2.5 rounded-2xl border shadow-xl backdrop-blur-md flex items-center gap-3 transition-all ${
      stageMode
        ? 'bg-zinc-950/90 border-zinc-800 text-zinc-100 shadow-amber-500/5'
        : 'bg-white/90 border-slate-200 text-slate-800 shadow-slate-200/50'
    }`}>
      <button
        onClick={() => setIsScrolling(!isScrolling)}
        className={`px-3.5 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition-all ${
          isScrolling
            ? 'bg-amber-500 text-white shadow-md animate-pulse'
            : stageMode
            ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
            : 'bg-slate-900 text-white hover:bg-slate-800'
        }`}
      >
        {isScrolling ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        <span>{isScrolling ? 'Pausar Rolagem' : 'Rolagem Auto'}</span>
      </button>

      {/* Speed Slider */}
      <div className="hidden sm:flex items-center gap-2 px-2">
        <Zap className="w-3.5 h-3.5 text-amber-500" />
        <span className="text-xs font-medium">{speed}x</span>
        <input
          type="range"
          min="1"
          max="5"
          step="1"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-16 accent-amber-500 cursor-pointer"
        />
      </div>

      <button
        onClick={scrollToTop}
        className={`p-2 rounded-xl border transition-all ${
          stageMode ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
        }`}
        title="Voltar ao topo"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </div>
  );
};
