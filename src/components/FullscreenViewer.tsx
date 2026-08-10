import React, { useState, useEffect, useRef } from 'react';
import { TransposeSettings } from '../types';
import {
  isLineAChordLine,
  transposeChordLine,
  transposeInlineBrackets,
  CHORD_REGEX,
  isChordToken,
  INLINE_BRACKET_REGEX,
  semitoneToNote,
  noteToSemitone
} from '../utils/chordTransposer';
import {
  Minimize2,
  X,
  Play,
  Pause,
  ArrowUp,
  Plus,
  Minus,
  RotateCcw,
  Sun,
  Moon,
  Music2,
  Columns,
  Type,
  Eye,
  Zap,
  Maximize2
} from 'lucide-react';

interface FullscreenViewerProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  settings: TransposeSettings;
  songTitle: string;
  songArtist: string;
  detectedKey: string;
  stageMode: boolean;
  onUpdateSettings: (newSettings: Partial<TransposeSettings>) => void;
  onToggleStageMode: () => void;
  onChordClick?: (chord: string) => void;
  selectedChordForDiagram?: string;
}

export const FullscreenViewer: React.FC<FullscreenViewerProps> = ({
  isOpen,
  onClose,
  content,
  settings,
  songTitle,
  songArtist,
  detectedKey,
  stageMode,
  onUpdateSettings,
  onToggleStageMode,
  onChordClick,
  selectedChordForDiagram,
}) => {
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2);
  const containerRef = useRef<HTMLDivElement>(null);

  // Compute transposed key display
  const originalRootMatch = detectedKey ? detectedKey.match(/^([A-G](?:#|b)?)(m)?/) : null;
  const originalRoot = originalRootMatch ? originalRootMatch[1] : 'C';
  const isMinorKey = originalRootMatch ? !!originalRootMatch[2] : false;
  const currentSemi = noteToSemitone(originalRoot);
  const targetSemi = (currentSemi + settings.semitones) % 12;
  const computedTargetNote = semitoneToNote(targetSemi, settings.accidentalPref, settings.targetKey);
  const computedTargetKey = `${computedTargetNote}${isMinorKey ? 'm' : ''}`;

  // Close on ESC key or Space to toggle scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      if (e.key === ' ' && e.target === document.body) {
        e.preventDefault();
        setIsScrolling((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Handle native browser fullscreen mode on open/close
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {
          // Fullscreen API blocked or unsupported, fallback to fixed overlay
        });
      }
    } else {
      document.body.style.overflow = '';
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle auto scroll inside fullscreen container
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isScrolling && containerRef.current) {
      interval = setInterval(() => {
        if (containerRef.current) {
          containerRef.current.scrollBy({ top: scrollSpeed, behavior: 'smooth' });
        }
      }, 50);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isScrolling, scrollSpeed]);

  if (!isOpen) return null;

  const fontClasses: Record<string, string> = {
    sm: 'text-sm leading-relaxed',
    md: 'text-base leading-relaxed',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose',
    '2xl': 'text-2xl leading-loose',
    '3xl': 'text-3xl leading-loose',
  };

  const currentFont = fontClasses[settings.fontSize] || fontClasses['lg'];

  const lines = content.split('\n');

  // Transposed line rendering logic
  const renderLine = (line: string, index: number) => {
    const headerMatch = line.match(/^\s*\[(Intro|Refrão|Solo|Primeira Parte|Segunda Parte|Outro|Ponte|Pré-Refrão|Final|Ponte\/Refrão|Verso)\]\s*$/i);
    if (headerMatch) {
      return (
        <div key={index} className="my-4 pt-3">
          <span className={`inline-block px-3.5 py-1.5 rounded-lg font-sans text-xs font-black uppercase tracking-widest ${
            stageMode
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-xs'
              : 'bg-amber-100 text-amber-950 border border-amber-300 shadow-xs'
          }`}>
            {headerMatch[0].trim()}
          </span>
        </div>
      );
    }

    if (settings.inlineBrackets) {
      const transposedInline = transposeInlineBrackets(
        line,
        settings.semitones,
        settings.accidentalPref,
        settings.targetKey,
        settings.notation
      );

      const parts = [];
      let lastIndex = 0;
      let match;
      const bracketRegex = new RegExp(INLINE_BRACKET_REGEX);

      while ((match = bracketRegex.exec(transposedInline)) !== null) {
        if (match.index > lastIndex) {
          parts.push(transposedInline.substring(lastIndex, match.index));
        }
        const chord = match[1];
        parts.push(
          <span
            key={match.index}
            onClick={() => onChordClick && onChordClick(chord)}
            className={`font-black cursor-pointer transition-transform hover:scale-110 inline-block px-1.5 py-0.5 rounded ${
              selectedChordForDiagram === chord
                ? 'bg-amber-500 text-white ring-2 ring-amber-400'
                : settings.highlightChords
                ? stageMode ? 'text-amber-400 font-black bg-amber-500/15' : 'text-amber-700 font-black bg-amber-100'
                : stageMode ? 'text-zinc-100 font-bold' : 'text-slate-900 font-bold'
            }`}
          >
            [{chord}]
          </span>
        );
        lastIndex = match.index + match[0].length;
      }
      if (lastIndex < transposedInline.length) {
        parts.push(transposedInline.substring(lastIndex));
      }

      return (
        <div key={index} className="whitespace-pre font-mono py-1">
          {parts.length > 0 ? parts : line}
        </div>
      );
    }

    if (isLineAChordLine(line)) {
      const transposedResult = transposeChordLine(
        line,
        settings.semitones,
        settings.accidentalPref,
        settings.targetKey,
        settings.notation
      );

      const transposedLineText = transposedResult.transposedText;
      const regex = new RegExp(CHORD_REGEX);
      const matches: { chord: string; index: number }[] = [];
      let m;

      while ((m = regex.exec(transposedLineText)) !== null) {
        if (isChordToken(m[0])) {
          matches.push({ chord: m[0], index: m.index });
        }
      }

      if (matches.length === 0) {
        return (
          <div key={index} className="whitespace-pre font-mono text-amber-500 font-black py-1">
            {transposedLineText}
          </div>
        );
      }

      let pos = 0;
      const elements = [];

      for (let i = 0; i < matches.length; i++) {
        const item = matches[i];
        if (item.index > pos) {
          elements.push(
            <span key={`space-${pos}`}>
              {transposedLineText.substring(pos, item.index)}
            </span>
          );
        }

        const isSelected = selectedChordForDiagram === item.chord;

        elements.push(
          <span
            key={`chord-${item.index}`}
            onClick={() => onChordClick && onChordClick(item.chord)}
            className={`font-black cursor-pointer transition-all inline-block px-1.5 py-0.5 rounded ${
              isSelected
                ? 'bg-amber-500 text-white ring-2 ring-amber-400 font-black scale-110 shadow-md'
                : settings.highlightChords
                ? stageMode
                  ? 'text-amber-400 bg-amber-500/15 hover:bg-amber-500/30 hover:text-amber-300'
                  : 'text-amber-700 bg-amber-100 hover:bg-amber-200 hover:text-amber-800'
                : stageMode
                ? 'text-zinc-100 font-bold hover:text-amber-400'
                : 'text-slate-900 font-bold hover:text-amber-600'
            }`}
            title={`Acorde ${item.chord}`}
          >
            {item.chord}
          </span>
        );

        pos = item.index + item.chord.length;
      }

      if (pos < transposedLineText.length) {
        elements.push(
          <span key={`tail-${pos}`}>
            {transposedLineText.substring(pos)}
          </span>
        );
      }

      return (
        <div key={index} className="whitespace-pre font-mono font-black py-1 my-0.5 select-none">
          {elements}
        </div>
      );
    }

    return (
      <div key={index} className={`whitespace-pre font-mono py-0.5 ${
        stageMode ? 'text-zinc-300' : 'text-slate-800'
      }`}>
        {line || '\u00A0'}
      </div>
    );
  };

  const handleSemitoneChange = (delta: number) => {
    onUpdateSettings({ semitones: settings.semitones + delta });
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col transition-colors duration-200 ${
      stageMode ? 'bg-zinc-950 text-zinc-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Top Floating Control Bar */}
      <header className={`sticky top-0 z-20 border-b backdrop-blur-md px-4 py-3 shadow-md flex flex-wrap items-center justify-between gap-3 ${
        stageMode ? 'bg-zinc-950/95 border-zinc-800' : 'bg-white/95 border-slate-200'
      }`}>
        {/* Left: Song Info & Transposed Key */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500 text-white">
            <Music2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black tracking-tight line-clamp-1">
                {songTitle || 'Cifra Transposta'}
              </h2>
              {songArtist && (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                  stageMode ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-100 text-slate-600'
                }`}>
                  {songArtist}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                stageMode ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-amber-100 text-amber-900 border border-amber-200'
              }`}>
                Tom Transposto: {computedTargetKey}
              </span>
              {settings.semitones !== 0 && (
                <span className="text-[11px] text-amber-500 font-medium">
                  ({settings.semitones > 0 ? `+${settings.semitones}` : settings.semitones} semitons)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center/Right: Quick Fullscreen Toolbar */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Quick Transpose Buttons */}
          <div className="flex items-center gap-1 bg-zinc-900/10 dark:bg-zinc-800/50 p-1 rounded-xl border border-slate-200 dark:border-zinc-800">
            <button
              onClick={() => handleSemitoneChange(-1)}
              className={`px-2 py-1 text-xs font-bold rounded-lg border transition-all ${
                stageMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700' : 'bg-white border-slate-200 hover:bg-slate-100'
              }`}
              title="Abaixar 1/2 Tom"
            >
              -1/2
            </button>
            <button
              onClick={() => onUpdateSettings({ semitones: 0 })}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                settings.semitones === 0
                  ? 'bg-amber-500 text-white font-black'
                  : stageMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'
              }`}
              title="Tom Original"
            >
              0
            </button>
            <button
              onClick={() => handleSemitoneChange(1)}
              className={`px-2 py-1 text-xs font-bold rounded-lg border transition-all ${
                stageMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700' : 'bg-white border-slate-200 hover:bg-slate-100'
              }`}
              title="Aumentar 1/2 Tom"
            >
              +1/2
            </button>
          </div>

          {/* Font Size Adjuster */}
          <div className="flex items-center gap-1 bg-zinc-900/10 dark:bg-zinc-800/50 p-1 rounded-xl border border-slate-200 dark:border-zinc-800">
            <Type className="w-3.5 h-3.5 text-amber-500 ml-1.5" />
            {(['md', 'lg', 'xl', '2xl', '3xl'] as const).map((size) => (
              <button
                key={size}
                onClick={() => onUpdateSettings({ fontSize: size })}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg uppercase ${
                  settings.fontSize === size
                    ? 'bg-amber-500 text-white font-black'
                    : stageMode ? 'text-zinc-400 hover:bg-zinc-800' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          {/* Column Toggle */}
          <button
            onClick={() => onUpdateSettings({ columns: settings.columns === 1 ? 2 : 1 })}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 ${
              stageMode ? 'bg-zinc-800 border-zinc-700 text-zinc-200' : 'bg-white border-slate-200 text-slate-800'
            }`}
            title="Alternar colunas"
          >
            <Columns className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">{settings.columns} {settings.columns === 1 ? 'Coluna' : 'Colunas'}</span>
          </button>

          {/* Auto Scroll Toggle */}
          <button
            onClick={() => setIsScrolling(!isScrolling)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all ${
              isScrolling
                ? 'bg-amber-500 text-white shadow-md animate-pulse'
                : stageMode
                ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isScrolling ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isScrolling ? 'Pausar' : 'Rolar'}</span>
          </button>

          {/* Dark / Light Toggle */}
          <button
            onClick={onToggleStageMode}
            className={`p-2 rounded-xl border transition-all ${
              stageMode
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
            title={stageMode ? 'Modo Claro' : 'Modo Escuro (Palco)'}
          >
            {stageMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Close Fullscreen Button */}
          <button
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
            title="Sair da Tela Cheia (ESC)"
          >
            <Minimize2 className="w-4 h-4" />
            <span>Sair da Tela Cheia</span>
          </button>
        </div>
      </header>

      {/* Main Fullscreen Scrollable Cifra Container */}
      <main
        ref={containerRef}
        className="flex-1 overflow-y-auto p-6 sm:p-12 md:p-16 max-w-6xl w-full mx-auto"
      >
        {/* Fullscreen Song Title Banner */}
        <div className={`mb-8 pb-6 border-b flex flex-wrap items-end justify-between gap-4 ${
          stageMode ? 'border-zinc-800' : 'border-slate-200'
        }`}>
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-2">
              {songTitle || 'Cifra Transposta'}
            </h1>
            {songArtist && (
              <p className={`text-lg sm:text-xl font-bold ${stageMode ? 'text-amber-400' : 'text-amber-600'}`}>
                {songArtist}
              </p>
            )}
          </div>

          <div className="flex flex-col items-end">
            <span className={`text-xs font-semibold uppercase tracking-wider ${stageMode ? 'text-zinc-500' : 'text-slate-400'}`}>
              Tom Atual
            </span>
            <span className="text-2xl sm:text-3xl font-black text-amber-500">
              {computedTargetKey}
            </span>
          </div>
        </div>

        {/* Formatted Transposed Cifra */}
        <div className={currentFont}>
          {settings.columns === 2 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                {lines.slice(0, Math.ceil(lines.length / 2)).map((line, idx) => renderLine(line, idx))}
              </div>
              <div>
                {lines.slice(Math.ceil(lines.length / 2)).map((line, idx) => renderLine(line, idx + Math.ceil(lines.length / 2)))}
              </div>
            </div>
          ) : (
            <div>
              {lines.map((line, idx) => renderLine(line, idx))}
            </div>
          )}
        </div>

        {/* Scroll To Top floating action inside Fullscreen */}
        <div className="mt-16 pt-8 text-center no-print">
          <button
            onClick={() => {
              if (containerRef.current) {
                containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all inline-flex items-center gap-2 ${
              stageMode ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
          >
            <ArrowUp className="w-4 h-4" />
            <span>Voltar ao Topo</span>
          </button>
        </div>
      </main>
    </div>
  );
};
