export type AccidentalPreference = 'auto' | 'sharp' | 'flat';

export type DisplayNotation = 'standard' | 'solfege'; // C, D, E vs Dó, Ré, Mí

export interface TransposeSettings {
  semitones: number; // e.g. -12 to +12
  targetKey: string; // e.g. 'G', 'Am'
  accidentalPref: AccidentalPreference;
  notation: DisplayNotation;
  fontSize: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  columns: 1 | 2;
  highlightChords: boolean;
  capoPosition: number; // 0 to 12
  stageMode: boolean;
  inlineBrackets: boolean; // whether to wrap chords in brackets like [C] or display above text
}

export interface ChordToken {
  original: string;
  transposed: string;
  root: string;
  transposedRoot: string;
  suffix: string;
  bass?: string;
  transposedBass?: string;
}

export interface LineParseResult {
  isChordLine: boolean;
  rawText: string;
  transposedText: string;
  tokens?: {
    chord: ChordToken;
    index: number;
    length: number;
  }[];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  originalKey: string;
  content: string;
  updatedAt: number;
  notes?: string;
}

export interface TranspositionHistoryItem {
  id: string;
  title: string;
  artist: string;
  originalKey: string;
  targetKey: string;
  semitones: number;
  content: string;
  timestamp: number;
}

export interface ChordDiagramInfo {
  chord: string;
  frets: (number | 'x')[]; // 6 strings from low E to high E: [x, 3, 2, 0, 1, 0]
  baseFret?: number;
  barre?: { fret: number; from: number; to: number };
  fingers?: (number | 0)[];
}
