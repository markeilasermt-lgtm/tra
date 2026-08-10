/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { SAMPLE_SONGS } from './data/sampleSongs';
import { TransposeSettings, Song, TranspositionHistoryItem } from './types';
import {
  detectKey,
  transposeChordLine,
  transposeInlineBrackets,
  isLineAChordLine
} from './utils/chordTransposer';

import { Navbar } from './components/Navbar';
import { TransposerControls } from './components/TransposerControls';
import { ChordEditor } from './components/ChordEditor';
import { ChordSheetViewer } from './components/ChordSheetViewer';
import { ChordDiagramsList } from './components/ChordDiagramsList';
import { AutoScrollToolbar } from './components/AutoScrollToolbar';
import { SongbookDrawer } from './components/SongbookDrawer';
import { TranspositionHistoryDrawer } from './components/TranspositionHistoryDrawer';
import { CapoCalculatorModal } from './components/CapoCalculatorModal';
import { FullscreenViewer } from './components/FullscreenViewer';
import { CifraClubImportModal } from './components/CifraClubImportModal';
import { Music2, ArrowRightLeft, Sparkles, AlertCircle } from 'lucide-react';

export default function App() {
  const [cifraContent, setCifraContent] = useState<string>('');
  const [songTitle, setSongTitle] = useState<string>('');
  const [songArtist, setSongArtist] = useState<string>('');

  const [settings, setSettings] = useState<TransposeSettings>({
    semitones: 0,
    targetKey: 'C',
    accidentalPref: 'auto',
    notation: 'standard',
    fontSize: 'md',
    columns: 1,
    highlightChords: true,
    capoPosition: 0,
    stageMode: false,
    inlineBrackets: false,
  });

  const [selectedChord, setSelectedChord] = useState<string | undefined>(undefined);
  const [copied, setCopied] = useState<boolean>(false);
  const [isSongbookOpen, setIsSongbookOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isCapoModalOpen, setIsCapoModalOpen] = useState<boolean>(false);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState<boolean>(false);
  const [isCifraClubModalOpen, setIsCifraClubModalOpen] = useState<boolean>(false);

  // Transposition History state
  const [history, setHistory] = useState<TranspositionHistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('transpositor_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persist history in localStorage
  useEffect(() => {
    try {
      localStorage.setItem('transpositor_history', JSON.stringify(history));
    } catch {
      // Storage unavailable
    }
  }, [history]);

  const handleCifraClubImport = (song: { title: string; artist: string; key: string; cifra: string }) => {
    if (song.title) setSongTitle(song.title);
    if (song.artist) setSongArtist(song.artist);
    if (song.cifra) setCifraContent(song.cifra);

    // Reset semitones transposition to 0
    setSettings((prev) => ({
      ...prev,
      semitones: 0,
      targetKey: song.key || prev.targetKey
    }));
  };

  // Saved songs in localStorage
  const [savedSongs, setSavedSongs] = useState<Song[]>(() => {
    try {
      const stored = localStorage.getItem('transpositor_saved_songs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Sync saved songs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('transpositor_saved_songs', JSON.stringify(savedSongs));
    } catch {
      // Storage unavailable
    }
  }, [savedSongs]);

  // Detect key automatically whenever content changes
  const detectedKeyInfo = useMemo(() => {
    return detectKey(cifraContent);
  }, [cifraContent]);

  const detectedKey = detectedKeyInfo.key;

  // Auto-record transposition history when target key or semitones change
  useEffect(() => {
    if (!cifraContent || !cifraContent.trim()) return;

    const title = songTitle.trim() || 'Sem Título';
    const artist = songArtist.trim() || 'Desconhecido';
    const origKey = detectedKey || 'C';
    const targetKey = settings.targetKey || origKey;

    const newItem: TranspositionHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title,
      artist,
      originalKey: origKey,
      targetKey,
      semitones: settings.semitones,
      content: cifraContent,
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      // Avoid duplicate consecutive entry
      if (
        prev.length > 0 &&
        prev[0].title === newItem.title &&
        prev[0].artist === newItem.artist &&
        prev[0].targetKey === newItem.targetKey &&
        prev[0].semitones === newItem.semitones
      ) {
        return prev;
      }
      return [newItem, ...prev].slice(0, 50);
    });
  }, [settings.semitones, settings.targetKey, songTitle, songArtist, cifraContent, detectedKey]);

  // Load song from history
  const handleLoadHistoryItem = (item: TranspositionHistoryItem) => {
    setSongTitle(item.title);
    setSongArtist(item.artist);
    setCifraContent(item.content);
    setSettings((prev) => ({
      ...prev,
      semitones: item.semitones,
      targetKey: item.targetKey,
    }));
  };

  // Delete single history item
  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  // Clear all history
  const handleClearHistory = () => {
    setHistory([]);
  };

  // Handle setting updates
  const handleUpdateSettings = (newSettings: Partial<TransposeSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Load a sample song or saved song
  const handleSelectSong = (song: Song) => {
    setCifraContent(song.content);
    setSongTitle(song.title);
    setSongArtist(song.artist);
    setSettings((prev) => ({
      ...prev,
      semitones: 0,
      targetKey: song.originalKey
    }));
  };

  // Save current song to repertoire
  const handleSaveCurrentSong = () => {
    if (!cifraContent.trim()) return;

    const newSong: Song = {
      id: Date.now().toString(),
      title: songTitle || 'Sem Título',
      artist: songArtist || 'Desconhecido',
      originalKey: detectedKey || 'C',
      content: cifraContent,
      updatedAt: Date.now(),
    };

    setSavedSongs((prev) => [newSong, ...prev.filter((s) => s.id !== newSong.id)]);
    setIsSongbookOpen(true);
  };

  // Delete song from repertoire
  const handleDeleteSong = (id: string) => {
    setSavedSongs((prev) => prev.filter((s) => s.id !== id));
  };

  // Copy transposed plain text to clipboard
  const handleCopyTransposed = async () => {
    if (!cifraContent) return;

    let output = '';

    if (songTitle || songArtist) {
      output += `${songTitle || 'Sem Título'}${songArtist ? ` - ${songArtist}` : ''}\n`;
      output += `Tom: ${settings.targetKey || detectedKey}\n\n`;
    }

    const lines = cifraContent.split('\n');

    for (const line of lines) {
      if (settings.inlineBrackets) {
        output += transposeInlineBrackets(
          line,
          settings.semitones,
          settings.accidentalPref,
          settings.targetKey,
          settings.notation
        ) + '\n';
      } else if (isLineAChordLine(line)) {
        const transposedResult = transposeChordLine(
          line,
          settings.semitones,
          settings.accidentalPref,
          settings.targetKey,
          settings.notation
        );
        output += transposedResult.transposedText + '\n';
      } else {
        output += line + '\n';
      }
    }

    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  // Handle printing
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
      settings.stageMode ? 'bg-zinc-950 text-zinc-100' : 'bg-slate-100/70 text-slate-900'
    }`}>
      {/* Header / Navbar */}
      <Navbar
        stageMode={settings.stageMode}
        onToggleStageMode={() => handleUpdateSettings({ stageMode: !settings.stageMode })}
        onOpenSongbook={() => setIsSongbookOpen(true)}
        onOpenCapoModal={() => setIsCapoModalOpen(true)}
        onPrint={handlePrint}
        onCopy={handleCopyTransposed}
        copied={copied}
        savedSongsCount={savedSongs.length}
        onOpenFullscreen={() => setIsFullscreenOpen(true)}
        onOpenCifraClubImport={() => setIsCifraClubModalOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
      />

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2.5 sm:px-6 lg:px-8 py-3 sm:py-6 space-y-3 sm:space-y-6">
        {/* Controls Section (Transposer, Keys, Semitones, Customizations) */}
        <section className="no-print">
          <TransposerControls
            settings={settings}
            detectedKey={detectedKey}
            onUpdateSettings={handleUpdateSettings}
            stageMode={settings.stageMode}
          />
        </section>

        {/* Workspace: Dual View (Editor & Transposed Cifra Result) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 items-start">
          {/* Input / Editor Column */}
          <div className="lg:col-span-5 no-print">
            <ChordEditor
              value={cifraContent}
              onChange={setCifraContent}
              onSelectSampleSong={handleSelectSong}
              stageMode={settings.stageMode}
              songTitle={songTitle}
              songArtist={songArtist}
              onTitleChange={setSongTitle}
              onArtistChange={setSongArtist}
              onOpenCifraClubImport={() => setIsCifraClubModalOpen(true)}
            />
          </div>

          {/* Result / Transposed Sheet Viewer Column */}
          <div className="lg:col-span-7 space-y-6 printable-sheet">
            <ChordSheetViewer
              content={cifraContent}
              settings={settings}
              songTitle={songTitle}
              songArtist={songArtist}
              detectedKey={detectedKey}
              stageMode={settings.stageMode}
              onChordClick={(chord) => setSelectedChord(chord)}
              selectedChordForDiagram={selectedChord}
              onOpenFullscreen={() => setIsFullscreenOpen(true)}
            />

            {/* Chord Fingerings Dictionary */}
            <div className="no-print">
              <ChordDiagramsList
                content={cifraContent}
                settings={settings}
                stageMode={settings.stageMode}
                selectedChord={selectedChord}
                onSelectChord={(c) => setSelectedChord(c)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Floating Hands-Free Auto Scroll Toolbar */}
      <div className="no-print">
        <AutoScrollToolbar stageMode={settings.stageMode} />
      </div>

      {/* Saved Songs Repertoire Drawer */}
      <SongbookDrawer
        isOpen={isSongbookOpen}
        onClose={() => setIsSongbookOpen(false)}
        songs={savedSongs}
        onLoadSong={handleSelectSong}
        onSaveCurrentSong={handleSaveCurrentSong}
        onDeleteSong={handleDeleteSong}
        stageMode={settings.stageMode}
        currentTitle={songTitle}
      />

      {/* Retractable Transposition History Drawer */}
      <TranspositionHistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onLoadHistoryItem={handleLoadHistoryItem}
        onDeleteHistoryItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
        stageMode={settings.stageMode}
      />

      {/* Capo Calculator Modal */}
      <CapoCalculatorModal
        isOpen={isCapoModalOpen}
        onClose={() => setIsCapoModalOpen(false)}
        detectedKey={detectedKey}
        stageMode={settings.stageMode}
        onApplyCapo={(fret) => {
          // Applying capo adjusts semitones shift -fret
          handleUpdateSettings({
            semitones: -fret,
            capoPosition: fret
          });
        }}
      />

      {/* Fullscreen Cifra Viewer Modal */}
      <FullscreenViewer
        isOpen={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
        content={cifraContent}
        settings={settings}
        songTitle={songTitle}
        songArtist={songArtist}
        detectedKey={detectedKey}
        stageMode={settings.stageMode}
        onUpdateSettings={handleUpdateSettings}
        onToggleStageMode={() => handleUpdateSettings({ stageMode: !settings.stageMode })}
        onChordClick={(chord) => setSelectedChord(chord)}
        selectedChordForDiagram={selectedChord}
      />

      {/* CifraClub Importer Modal */}
      <CifraClubImportModal
        isOpen={isCifraClubModalOpen}
        onClose={() => setIsCifraClubModalOpen(false)}
        onImportSuccess={handleCifraClubImport}
      />

      {/* Footer */}
      <footer className={`mt-12 py-6 border-t text-center text-xs no-print ${
        settings.stageMode ? 'border-zinc-900 text-zinc-600' : 'border-slate-200 text-slate-500'
      }`}>
        <p>Transpositor de Cifras • Mude o tom de qualquer música em segundos</p>
      </footer>
    </div>
  );
}
