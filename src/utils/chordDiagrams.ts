import { ChordDiagramInfo } from '../types';

// Database of popular guitar chord diagrams
// Frets: [E, A, D, G, B, e] where x means mute, 0 means open string, 1-12 means fret number
export const GUITAR_CHORDS_DB: Record<string, ChordDiagramInfo> = {
  // Major
  'C': { chord: 'C', frets: ['x', 3, 2, 0, 1, 0], baseFret: 1, fingers: [0, 3, 2, 0, 1, 0] },
  'D': { chord: 'D', frets: ['x', 'x', 0, 2, 3, 2], baseFret: 1, fingers: [0, 0, 0, 1, 3, 2] },
  'E': { chord: 'E', frets: [0, 2, 2, 1, 0, 0], baseFret: 1, fingers: [0, 2, 3, 1, 0, 0] },
  'F': { chord: 'F', frets: [1, 3, 3, 2, 1, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 6 } },
  'G': { chord: 'G', frets: [3, 2, 0, 0, 0, 3], baseFret: 1, fingers: [2, 1, 0, 0, 0, 3] },
  'A': { chord: 'A', frets: ['x', 0, 2, 2, 2, 0], baseFret: 1, fingers: [0, 0, 1, 2, 3, 0] },
  'B': { chord: 'B', frets: ['x', 2, 4, 4, 4, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 5 } },

  // Minor
  'Am': { chord: 'Am', frets: ['x', 0, 2, 2, 1, 0], baseFret: 1, fingers: [0, 0, 2, 3, 1, 0] },
  'Bm': { chord: 'Bm', frets: ['x', 2, 4, 4, 3, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 5 } },
  'Cm': { chord: 'Cm', frets: ['x', 3, 5, 5, 4, 3], baseFret: 3, barre: { fret: 3, from: 1, to: 5 } },
  'Dm': { chord: 'Dm', frets: ['x', 'x', 0, 2, 3, 1], baseFret: 1, fingers: [0, 0, 0, 2, 3, 1] },
  'Em': { chord: 'Em', frets: [0, 2, 2, 0, 0, 0], baseFret: 1, fingers: [0, 2, 3, 0, 0, 0] },
  'Fm': { chord: 'Fm', frets: [1, 3, 3, 1, 1, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 6 } },
  'Gm': { chord: 'Gm', frets: [3, 5, 5, 3, 3, 3], baseFret: 3, barre: { fret: 3, from: 1, to: 6 } },

  // Dominant 7ths
  'C7': { chord: 'C7', frets: ['x', 3, 2, 3, 1, 0], baseFret: 1, fingers: [0, 3, 2, 4, 1, 0] },
  'D7': { chord: 'D7', frets: ['x', 'x', 0, 2, 1, 2], baseFret: 1, fingers: [0, 0, 0, 2, 1, 3] },
  'E7': { chord: 'E7', frets: [0, 2, 0, 1, 0, 0], baseFret: 1, fingers: [0, 2, 0, 1, 0, 0] },
  'F7': { chord: 'F7', frets: [1, 3, 1, 2, 1, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 6 } },
  'G7': { chord: 'G7', frets: [3, 2, 0, 0, 0, 1], baseFret: 1, fingers: [3, 2, 0, 0, 0, 1] },
  'A7': { chord: 'A7', frets: ['x', 0, 2, 0, 2, 0], baseFret: 1, fingers: [0, 0, 2, 0, 3, 0] },
  'B7': { chord: 'B7', frets: ['x', 2, 1, 2, 0, 2], baseFret: 1, fingers: [0, 2, 1, 3, 0, 4] },

  // Sharps & Flats
  'F#m': { chord: 'F#m', frets: [2, 4, 4, 2, 2, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 6 } },
  'C#m': { chord: 'C#m', frets: ['x', 4, 6, 6, 5, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 5 } },
  'G#m': { chord: 'G#m', frets: [4, 6, 6, 4, 4, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 6 } },
  'Bb': { chord: 'Bb', frets: ['x', 1, 3, 3, 3, 1], baseFret: 1, barre: { fret: 1, from: 1, to: 5 } },
  'Eb': { chord: 'Eb', frets: ['x', 6, 8, 8, 8, 6], baseFret: 6, barre: { fret: 6, from: 1, to: 5 } },
  'Ab': { chord: 'Ab', frets: [4, 6, 6, 5, 4, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 6 } },
  'Db': { chord: 'Db', frets: ['x', 4, 6, 6, 6, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 5 } },
  'F#': { chord: 'F#', frets: [2, 4, 4, 3, 2, 2], baseFret: 2, barre: { fret: 2, from: 1, to: 6 } },
  'C#': { chord: 'C#', frets: ['x', 4, 6, 6, 6, 4], baseFret: 4, barre: { fret: 4, from: 1, to: 5 } }
};

// Fallback generator for unlisted chords
export function getChordDiagram(chordName: string): ChordDiagramInfo | null {
  if (!chordName) return null;

  // Clean chord string (strip bass notes like /G)
  const baseChord = chordName.split('/')[0].trim();

  if (GUITAR_CHORDS_DB[baseChord]) {
    return GUITAR_CHORDS_DB[baseChord];
  }

  // Fallback simplified lookup or return null
  const rootOnly = baseChord.replace(/[^A-G#b]/g, '');
  if (GUITAR_CHORDS_DB[rootOnly]) {
    return {
      ...GUITAR_CHORDS_DB[rootOnly],
      chord: chordName
    };
  }

  return null;
}
