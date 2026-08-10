import { AccidentalPreference, DisplayNotation, LineParseResult, ChordToken } from '../types';

// Chromatic scales
export const CHROMATIC_SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const CHROMATIC_FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

// All possible keys for key selector
export const ALL_KEYS = [
  'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B',
  'Cm', 'C#m', 'Dbm', 'Dm', 'D#m', 'Ebm', 'Em', 'Fm', 'F#m', 'Gbm', 'Gm', 'G#m', 'Abm', 'Am', 'A#m', 'Bbm', 'Bm'
];

// Latin/Solfege map
const LATIN_MAP: Record<string, string> = {
  'C': 'Dó', 'C#': 'Dó#', 'Db': 'Réb',
  'D': 'Ré', 'D#': 'Ré#', 'Eb': 'Míb',
  'E': 'Mí',
  'F': 'Fá', 'F#': 'Fá#', 'Gb': 'Solb',
  'G': 'Sol', 'G#': 'Sol#', 'Ab': 'Láb',
  'A': 'Lá', 'A#': 'Lá#', 'Bb': 'Sib',
  'B': 'Si'
};

// Normalize note names
export function normalizeNote(note: string): string {
  const normMap: Record<string, string> = {
    'B#': 'C', 'Cb': 'B', 'E#': 'F', 'Fb': 'E',
    'DO': 'C', 'RE': 'D', 'MI': 'E', 'FA': 'F', 'SOL': 'G', 'LA': 'A', 'SI': 'B',
    'DÓ': 'C', 'RÉ': 'D', 'MÍ': 'E', 'FÁ': 'F', 'LÁ': 'A'
  };
  const upper = note.trim().toUpperCase();
  return normMap[upper] || upper;
}

// Map note to semitone index (0 to 11)
export function noteToSemitone(note: string): number {
  const cleanNote = normalizeNote(note);
  let idx = CHROMATIC_SHARPS.indexOf(cleanNote);
  if (idx !== -1) return idx;
  idx = CHROMATIC_FLATS.indexOf(cleanNote);
  if (idx !== -1) return idx;

  // Handles double sharps/flats or unusual inputs
  if (cleanNote.startsWith('C')) return 0;
  if (cleanNote.startsWith('D')) return 2;
  if (cleanNote.startsWith('E')) return 4;
  if (cleanNote.startsWith('F')) return 5;
  if (cleanNote.startsWith('G')) return 7;
  if (cleanNote.startsWith('A')) return 9;
  if (cleanNote.startsWith('B')) return 11;

  return 0;
}

// Convert semitone index (0-11) back to note string
export function semitoneToNote(
  semitone: number,
  preference: AccidentalPreference = 'auto',
  targetKey: string = 'C'
): string {
  const normalizedSemitone = ((semitone % 12) + 12) % 12;

  if (preference === 'sharp') {
    return CHROMATIC_SHARPS[normalizedSemitone];
  }
  if (preference === 'flat') {
    return CHROMATIC_FLATS[normalizedSemitone];
  }

  // Auto mode: check target key or common keys preference
  const isFlatKey = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm'].includes(targetKey);
  if (isFlatKey) {
    return CHROMATIC_FLATS[normalizedSemitone];
  }
  return CHROMATIC_SHARPS[normalizedSemitone];
}

// Regex to capture root note, modifiers/suffixes, and bass note
// e.g., C#m7(b5)/G#, Ebmaj7/Bb, F#7sus4, Asus2, G5
export const CHORD_REGEX = /\b([A-G](?:#|b)?)(m|maj|min|dim|aug|sus|add|m7|7|maj7|9|11|13|6|m6|7b5|7#5|m7b5|5|2|4|\+(?:5)?|\-(?:5)?|\(.*\))*(?:\/([A-G](?:#|b)?))?\b/g;

export const INLINE_BRACKET_REGEX = /\[([A-G](?:#|b)?(?:m|maj|min|dim|aug|sus|add|m7|7|maj7|9|11|13|6|m6|7b5|7#5|m7b5|5|2|4|\+)*?(?:\/[A-G](?:#|b)?)?)\]/g;

export function isChordToken(word: string): boolean {
  if (!word || word.trim().length === 0) return false;
  const clean = word.trim();
  // Filter out common Portuguese words that look like notes (e.g., "A", "E", "B", "Em")
  // Only classify as chord if pattern strictly matches or contains numbers/slash/modifiers
  const singleLetterWords = ['a', 'e', 'o', 'em', 'da', 'do', 'na', 'no', 'de', 'um', 'se', 'com', 'por'];
  if (singleLetterWords.includes(clean.toLowerCase())) {
    return false;
  }
  const match = clean.match(/^([A-G](?:#|b)?)(m|maj|min|dim|aug|sus|add|m7|7|maj7|9|11|13|6|m6|7b5|7#5|m7b5|5|2|4|\+|\-|\(.*\))*(?:\/([A-G](?:#|b)?))?$/i);
  return !!match;
}

// Transpose a single chord string (e.g. "C#m7/G#")
export function transposeChordString(
  chordStr: string,
  semitones: number,
  accidentalPref: AccidentalPreference = 'auto',
  targetKey: string = 'C',
  notation: DisplayNotation = 'standard'
): string {
  if (semitones === 0 && notation === 'standard') return chordStr;

  const match = chordStr.match(/^([A-G](?:#|b)?)(.*?)(?:\/([A-G](?:#|b)?))?$/);
  if (!match) return chordStr;

  const root = match[1];
  const suffix = match[2] || '';
  const bass = match[3];

  const rootSemi = noteToSemitone(root);
  const newRootSemi = rootSemi + semitones;
  let newRoot = semitoneToNote(newRootSemi, accidentalPref, targetKey);

  let newBass = '';
  if (bass) {
    const bassSemi = noteToSemitone(bass);
    const newBassSemi = bassSemi + semitones;
    newBass = '/' + semitoneToNote(newBassSemi, accidentalPref, targetKey);
  }

  if (notation === 'solfege') {
    newRoot = LATIN_MAP[newRoot] || newRoot;
    if (bass) {
      const bNote = newBass.substring(1);
      newBass = '/' + (LATIN_MAP[bNote] || bNote);
    }
  }

  return `${newRoot}${suffix}${newBass}`;
}

// Determine if a line consists primarily of chords
export function isLineAChordLine(line: string): boolean {
  if (!line || line.trim().length === 0) return false;

  // Split by whitespace
  const tokens = line.trim().split(/\s+/);
  if (tokens.length === 0) return false;

  let chordCount = 0;
  let nonChordWords = 0;

  for (const token of tokens) {
    // Strip trailing commas, parens if present
    const cleanToken = token.replace(/[(),.]/g, '');
    if (!cleanToken) continue;

    if (isChordToken(cleanToken)) {
      chordCount++;
    } else {
      nonChordWords++;
    }
  }

  // A chord line usually has far more chords than non-chord text
  if (chordCount > 0 && chordCount >= nonChordWords) {
    return true;
  }
  return false;
}

// Transpose a single chord line while maintaining column positions relative to lyrics underneath
export function transposeChordLine(
  line: string,
  semitones: number,
  accidentalPref: AccidentalPreference = 'auto',
  targetKey: string = 'C',
  notation: DisplayNotation = 'standard'
): LineParseResult {
  if (semitones === 0 && notation === 'standard') {
    return {
      isChordLine: true,
      rawText: line,
      transposedText: line
    };
  }

  // Find all chord matches with their index positions
  const matches: { chord: string; index: number; transposed: string }[] = [];
  const regex = new RegExp(CHORD_REGEX);
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    const chordStr = match[0];
    const index = match.index;
    const transposed = transposeChordString(chordStr, semitones, accidentalPref, targetKey, notation);

    matches.push({
      chord: chordStr,
      index,
      transposed
    });
  }

  if (matches.length === 0) {
    return {
      isChordLine: false,
      rawText: line,
      transposedText: line
    };
  }

  // Reconstruct line preserving spaces and alignment as closely as possible
  let result = '';
  let currentPos = 0;
  let offsetShift = 0; // Tracks character length delta from previous transpositions

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const spacesBefore = m.index - currentPos;

    // Adjust spaces based on previous length expansion/contraction
    const adjustedSpacesCount = Math.max(1, spacesBefore - offsetShift);

    if (currentPos === 0) {
      result += ' '.repeat(Math.max(0, m.index));
    } else {
      result += ' '.repeat(adjustedSpacesCount);
    }

    result += m.transposed;

    const lengthDelta = m.transposed.length - m.chord.length;
    offsetShift += lengthDelta;
    currentPos = m.index + m.chord.length;
  }

  // Add remaining trailing spaces or text
  if (currentPos < line.length) {
    result += line.substring(currentPos);
  }

  return {
    isChordLine: true,
    rawText: line,
    transposedText: result
  };
}

// Transpose text that contains inline bracket chords, e.g. "Eu sei que [C]nada [G/B]sou..."
export function transposeInlineBrackets(
  text: string,
  semitones: number,
  accidentalPref: AccidentalPreference = 'auto',
  targetKey: string = 'C',
  notation: DisplayNotation = 'standard'
): string {
  return text.replace(INLINE_BRACKET_REGEX, (_, chord) => {
    const transposed = transposeChordString(chord, semitones, accidentalPref, targetKey, notation);
    return `[${transposed}]`;
  });
}

// Detect key of the song automatically based on chord frequencies and root notes
export function detectKey(text: string): { key: string; isMinor: boolean; confidence: number } {
  const matches: string[] = text.match(CHORD_REGEX) || [];
  if (matches.length === 0) {
    return { key: 'C', isMinor: false, confidence: 0 };
  }

  const rootCounts: Record<string, number> = {};
  const minorCounts: Record<string, boolean> = {};

  let firstChord = '';

  matches.forEach((chordStr, idx) => {
    if (!isChordToken(chordStr)) return;

    const m = chordStr.match(/^([A-G](?:#|b)?)(m|maj|min|dim|aug|sus|add|m7|7|maj7|9|11|13|6|m6|7b5|7#5|m7b5|5|2|4)*/i);
    if (!m) return;

    const root = normalizeNote(m[1]);
    const quality = (m[2] || '').toLowerCase();
    const isMinor = quality.startsWith('m') && !quality.startsWith('maj');

    if (idx === 0) firstChord = root + (isMinor ? 'm' : '');

    rootCounts[root] = (rootCounts[root] || 0) + 1;
    if (isMinor) minorCounts[root] = true;
  });

  // Find most frequent root
  let maxCount = 0;
  let topRoot = 'C';

  Object.entries(rootCounts).forEach(([root, count]) => {
    if (count > maxCount) {
      maxCount = count;
      topRoot = root;
    }
  });

  // Check if first or last chord gives stronger key indicator
  if (firstChord) {
    const firstRoot = firstChord.replace(/m$/, '');
    if (rootCounts[firstRoot] && rootCounts[firstRoot] >= Math.ceil(maxCount * 0.6)) {
      topRoot = firstRoot;
    }
  }

  const isMinor = !!minorCounts[topRoot];
  const key = `${topRoot}${isMinor ? 'm' : ''}`;

  return {
    key,
    isMinor,
    confidence: Math.min(100, Math.round((maxCount / matches.length) * 100))
  };
}

// Extract all unique chords from a text song
export function extractUniqueChords(text: string): string[] {
  const matches: string[] = text.match(CHORD_REGEX) || [];
  const unique = new Set<string>();

  matches.forEach(token => {
    if (isChordToken(token)) {
      unique.add(token.trim());
    }
  });

  return Array.from(unique);
}

// Calculate capo relationship
export function calculateCapoTransposition(originalKey: string, capoFret: number): {
  playKey: string;
  soundKey: string;
} {
  const rootMatch = originalKey.match(/^([A-G](?:#|b)?)(m)?/);
  if (!rootMatch) return { playKey: originalKey, soundKey: originalKey };

  const root = rootMatch[1];
  const isMinor = !!rootMatch[2];
  const semi = noteToSemitone(root);

  // If you place Capo at fret X, playing shapes in original key sounds X semitones higher!
  const soundSemi = (semi + capoFret) % 12;
  const soundNote = semitoneToNote(soundSemi);

  // If you want to play shapes that sound like original key with capo at fret X, you transpose shapes -X semitones!
  const playSemi = (semi - capoFret + 12) % 12;
  const playNote = semitoneToNote(playSemi);

  return {
    playKey: `${playNote}${isMinor ? 'm' : ''}`,
    soundKey: `${soundNote}${isMinor ? 'm' : ''}`
  };
}
