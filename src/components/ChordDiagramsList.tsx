import React from 'react';
import { getChordDiagram } from '../utils/chordDiagrams';
import { extractUniqueChords, transposeChordString } from '../utils/chordTransposer';
import { TransposeSettings, ChordDiagramInfo } from '../types';
import { Guitar, Info } from 'lucide-react';

interface ChordDiagramsListProps {
  content: string;
  settings: TransposeSettings;
  stageMode: boolean;
  selectedChord?: string;
  onSelectChord?: (chord: string) => void;
}

export const ChordDiagramsList: React.FC<ChordDiagramsListProps> = ({
  content,
  settings,
  stageMode,
  selectedChord,
  onSelectChord,
}) => {
  // Extract all raw chords, then transpose each unique chord
  const rawChords = extractUniqueChords(content);
  if (rawChords.length === 0) return null;

  const transposedChordsSet = new Set<string>();
  rawChords.forEach((c) => {
    const transposed = transposeChordString(
      c,
      settings.semitones,
      settings.accidentalPref,
      settings.targetKey,
      settings.notation
    );
    transposedChordsSet.add(transposed);
  });

  const transposedChordsList = Array.from(transposedChordsSet);

  return (
    <div className={`rounded-2xl p-4 sm:p-6 border shadow-xs transition-colors ${
      stageMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-slate-200/80 text-slate-800'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
          <Guitar className="w-4 h-4 text-amber-500" />
          Dicionário de Acordes da Música ({transposedChordsList.length})
        </h3>
        <span className={`text-xs ${stageMode ? 'text-zinc-500' : 'text-slate-400'}`}>
          Violão / Guitarra
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {transposedChordsList.map((chord) => {
          const diagram = getChordDiagram(chord);
          const isSelected = selectedChord === chord;

          return (
            <div
              key={chord}
              onClick={() => onSelectChord && onSelectChord(chord)}
              className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                isSelected
                  ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/50 scale-105'
                  : stageMode
                  ? 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="font-extrabold text-sm mb-2 text-amber-500">
                {chord}
              </div>

              {diagram ? (
                <SVGChordDiagram diagram={diagram} stageMode={stageMode} />
              ) : (
                <div className="py-4 text-[10px] opacity-50 flex flex-col items-center gap-1">
                  <Info className="w-4 h-4" />
                  <span>Sem gráfico</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// SVG Chord Diagram renderer
const SVGChordDiagram: React.FC<{ diagram: ChordDiagramInfo; stageMode: boolean }> = ({ diagram, stageMode }) => {
  const width = 80;
  const height = 90;
  const startX = 15;
  const startY = 20;
  const stringSpacing = 10;
  const fretSpacing = 14;
  const numFrets = 4;

  const strokeColor = stageMode ? '#a1a1aa' : '#475569';
  const dotColor = '#f59e0b'; // Amber 500
  const textColor = stageMode ? '#d4d4d8' : '#334155';

  return (
    <svg width={width} height={height} className="mx-auto block">
      {/* Nut / Base Fret indicator */}
      {diagram.baseFret && diagram.baseFret > 1 ? (
        <text
          x={startX - 10}
          y={startY + 10}
          fontSize="9"
          fontWeight="bold"
          fill={textColor}
        >
          {diagram.baseFret}ª
        </text>
      ) : (
        <rect
          x={startX}
          y={startY - 3}
          width={stringSpacing * 5}
          height="3"
          fill={textColor}
        />
      )}

      {/* Fret lines (horizontal) */}
      {Array.from({ length: numFrets + 1 }).map((_, f) => (
        <line
          key={`fret-${f}`}
          x1={startX}
          y1={startY + f * fretSpacing}
          x2={startX + stringSpacing * 5}
          y2={startY + f * fretSpacing}
          stroke={strokeColor}
          strokeWidth="1"
        />
      ))}

      {/* String lines (vertical, 6 strings) */}
      {Array.from({ length: 6 }).map((_, s) => (
        <line
          key={`string-${s}`}
          x1={startX + s * stringSpacing}
          y1={startY}
          x2={startX + s * stringSpacing}
          y2={startY + numFrets * fretSpacing}
          stroke={strokeColor}
          strokeWidth="1"
        />
      ))}

      {/* Top markers (X for muted, O for open string) */}
      {diagram.frets.map((fret, s) => {
        const x = startX + s * stringSpacing;
        const y = startY - 8;

        if (fret === 'x') {
          return (
            <text key={`top-${s}`} x={x} y={y} fontSize="9" fontWeight="bold" fill="#ef4444" textAnchor="middle">
              ✕
            </text>
          );
        }
        if (fret === 0) {
          return (
            <circle key={`top-${s}`} cx={x} cy={y - 2} r="2.5" fill="none" stroke={textColor} strokeWidth="1" />
          );
        }
        return null;
      })}

      {/* Barre indicator */}
      {diagram.barre && (
        <rect
          x={startX + (diagram.barre.from - 1) * stringSpacing - 3}
          y={startY + (diagram.barre.fret - (diagram.baseFret || 1) + 0.5) * fretSpacing - 3}
          width={(diagram.barre.to - diagram.barre.from) * stringSpacing + 6}
          height="6"
          rx="3"
          fill={dotColor}
        />
      )}

      {/* Finger Dots */}
      {diagram.frets.map((fret, s) => {
        if (typeof fret !== 'number' || fret === 0) return null;

        const relativeFret = fret - (diagram.baseFret ? diagram.baseFret - 1 : 0);
        if (relativeFret < 1 || relativeFret > numFrets) return null;

        const cx = startX + s * stringSpacing;
        const cy = startY + (relativeFret - 0.5) * fretSpacing;

        return (
          <circle
            key={`dot-${s}`}
            cx={cx}
            cy={cy}
            r="4"
            fill={dotColor}
          />
        );
      })}
    </svg>
  );
};
