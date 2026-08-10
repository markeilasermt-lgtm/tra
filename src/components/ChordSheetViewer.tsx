import React from 'react';
import { TransposeSettings } from '../types';
import {
  transposeChordString,
  isLineAChordLine,
  transposeChordLine,
  transposeInlineBrackets,
  CHORD_REGEX,
  isChordToken,
  INLINE_BRACKET_REGEX,
  semitoneToNote,
  noteToSemitone
} from '../utils/chordTransposer';
import { Eye, Guitar, Sparkles, Maximize2 } from 'lucide-react';

interface ChordSheetViewerProps {
  content: string;
  settings: TransposeSettings;
  songTitle: string;
  songArtist: string;
  detectedKey: string;
  stageMode: boolean;
  onChordClick?: (chord: string) => void;
  selectedChordForDiagram?: string;
  onOpenFullscreen?: () => void;
}

export const ChordSheetViewer: React.FC<ChordSheetViewerProps> = ({
  content,
  settings,
  songTitle,
  songArtist,
  detectedKey,
  stageMode,
  onChordClick,
  selectedChordForDiagram,
  onOpenFullscreen,
}) => {
  if (!content || content.trim().length === 0) {
    return (
      <div className={`rounded-2xl p-8 text-center border transition-colors ${
        stageMode ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-slate-50 border-slate-200 text-slate-400'
      }`}>
        <Guitar className="w-12 h-12 mx-auto mb-3 opacity-40" />
        <h3 className="text-base font-semibold mb-1">Nenhuma cifra adicionada</h3>
        <p className="text-xs max-w-sm mx-auto">
          Cole uma cifra no campo ao lado para visualizar a transposição automática do tom com formatação legível.
        </p>
      </div>
    );
  }

  // Calculate target key
  const originalRootMatch = detectedKey ? detectedKey.match(/^([A-G](?:#|b)?)(m)?/) : null;
  const originalRoot = originalRootMatch ? originalRootMatch[1] : 'C';
  const isMinorKey = originalRootMatch ? !!originalRootMatch[2] : false;
  const currentSemi = noteToSemitone(originalRoot);
  const targetSemi = (currentSemi + settings.semitones) % 12;
  const computedTargetNote = semitoneToNote(targetSemi, settings.accidentalPref, settings.targetKey);
  const computedTargetKey = `${computedTargetNote}${isMinorKey ? 'm' : ''}`;

  const fontSizeClasses: Record<string, string> = {
    sm: 'text-xs leading-relaxed',
    md: 'text-sm leading-relaxed',
    lg: 'text-base leading-loose',
    xl: 'text-lg leading-loose',
    '2xl': 'text-xl leading-loose',
    '3xl': 'text-2xl leading-loose',
  };

  // Process text line by line
  const lines = content.split('\n');

  // Render line logic
  const renderLine = (line: string, index: number) => {
    // Check if section header e.g. [Intro], [Refrão], [Solo], [Bridge]
    const headerMatch = line.match(/^\s*\[(Intro|Refrão|Solo|Primeira Parte|Segunda Parte|Outro|Ponte|Pré-Refrão|Final|Ponte\/Refrão|Verso)\]\s*$/i);
    if (headerMatch) {
      return (
        <div key={index} className="my-3 pt-2">
          <span className={`inline-block px-3 py-1 rounded-md font-sans text-xs font-bold uppercase tracking-wider ${
            stageMode
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              : 'bg-amber-100 text-amber-900 border border-amber-200 shadow-2xs'
          }`}>
            {headerMatch[0].trim()}
          </span>
        </div>
      );
    }

    // Inline brackets mode option
    if (settings.inlineBrackets) {
      const transposedInline = transposeInlineBrackets(
        line,
        settings.semitones,
        settings.accidentalPref,
        settings.targetKey,
        settings.notation
      );

      // Highlight bracket chords inside line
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
            className={`font-bold cursor-pointer transition-transform hover:scale-105 inline-block px-1 rounded ${
              selectedChordForDiagram === chord
                ? 'bg-amber-500 text-white ring-2 ring-amber-400'
                : settings.highlightChords
                ? stageMode ? 'text-amber-400 font-extrabold bg-amber-500/10' : 'text-amber-600 font-extrabold bg-amber-50'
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
        <div key={index} className="whitespace-pre font-mono py-0.5">
          {parts.length > 0 ? parts : line}
        </div>
      );
    }

    // Standard 2-line mode: check if line is chord line
    if (isLineAChordLine(line)) {
      const transposedResult = transposeChordLine(
        line,
        settings.semitones,
        settings.accidentalPref,
        settings.targetKey,
        settings.notation
      );

      // Render chords with interactive tags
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
          <div key={index} className="whitespace-pre font-mono text-amber-500 font-bold py-0.5">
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
            className={`font-bold cursor-pointer transition-all inline-block px-1 py-0.5 rounded ${
              isSelected
                ? 'bg-amber-500 text-white ring-2 ring-amber-400 font-extrabold scale-105'
                : settings.highlightChords
                ? stageMode
                  ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 hover:text-amber-300'
                  : 'text-amber-600 bg-amber-50/80 hover:bg-amber-100 hover:text-amber-700'
                : stageMode
                ? 'text-zinc-100 font-bold hover:text-amber-400'
                : 'text-slate-900 font-bold hover:text-amber-600'
            }`}
            title={`Ver digitação do acorde ${item.chord}`}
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
        <div key={index} className="whitespace-pre font-mono font-bold py-0.5 my-0.5 select-none">
          {elements}
        </div>
      );
    }

    // Standard Lyric line
    return (
      <div key={index} className={`whitespace-pre font-mono py-0.5 ${
        stageMode ? 'text-zinc-300' : 'text-slate-700'
      }`}>
        {line || '\u00A0'}
      </div>
    );
  };

  return (
    <div className={`rounded-2xl p-6 sm:p-8 border shadow-xs transition-colors ${
      stageMode 
        ? 'bg-zinc-950 border-zinc-800 text-zinc-100' 
        : 'bg-white border-slate-200/80 text-slate-900'
    }`}>
      {/* Title Header on Final Result */}
      <div className={`mb-6 pb-4 border-b flex flex-wrap items-center justify-between gap-3 ${
        stageMode ? 'border-zinc-800' : 'border-slate-100'
      }`}>
        <div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight mb-0.5">
            {songTitle || 'Cifra Transposta'}
          </h2>
          {songArtist && (
            <p className={`text-xs sm:text-sm font-semibold mb-1 ${stageMode ? 'text-amber-400' : 'text-amber-600'}`}>
              {songArtist}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
              stageMode ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-amber-100 text-amber-900 border border-amber-200'
            }`}>
              Tom Transposto: {computedTargetKey}
            </span>
          </div>
        </div>

        {onOpenFullscreen && (
          <button
            onClick={onOpenFullscreen}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-600 active:scale-95 text-white shadow-sm transition-all flex items-center gap-2 cursor-pointer no-print"
            title="Visualizar a cifra transposta em toda a tela"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Ver em Tela Cheia</span>
          </button>
        )}
      </div>

      {/* Main Sheet Output Area */}
      <div className={`${fontSizeClasses[settings.fontSize]} overflow-x-auto`}>
        {settings.columns === 2 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
    </div>
  );
};
