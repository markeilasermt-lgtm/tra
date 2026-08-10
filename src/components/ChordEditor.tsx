import React from 'react';
import { SAMPLE_SONGS } from '../data/sampleSongs';
import { Song } from '../types';
import { FileText, Sparkles, Trash2, Clipboard, Music, Download } from 'lucide-react';

interface ChordEditorProps {
  value: string;
  onChange: (newValue: string) => void;
  onSelectSampleSong: (song: Song) => void;
  stageMode: boolean;
  songTitle: string;
  songArtist: string;
  onTitleChange: (title: string) => void;
  onArtistChange: (artist: string) => void;
  onOpenCifraClubImport?: () => void;
}

export const ChordEditor: React.FC<ChordEditorProps> = ({
  value,
  onChange,
  onSelectSampleSong,
  stageMode,
  songTitle,
  songArtist,
  onTitleChange,
  onArtistChange,
  onOpenCifraClubImport,
}) => {
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text);
      }
    } catch {
      // Clipboard API fallback
    }
  };

  return (
    <div className={`rounded-xl sm:rounded-2xl p-3 sm:p-5 border shadow-2xs transition-colors ${
      stageMode 
        ? 'bg-zinc-900 border-zinc-800 text-zinc-100' 
        : 'bg-white border-slate-200/80 text-slate-800'
    }`}>
      {/* Song Info Inputs */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div>
          <label className={`block text-[11px] sm:text-xs font-semibold mb-0.5 ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Nome da Música
          </label>
          <input
            type="text"
            value={songTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Ex: Evidências"
            className={`w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg sm:rounded-xl border focus:outline-hidden focus:ring-2 focus:ring-amber-500 ${
              stageMode 
                ? 'bg-zinc-950 border-zinc-800 text-zinc-100 placeholder-zinc-600' 
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
            }`}
          />
        </div>
        <div>
          <label className={`block text-[11px] sm:text-xs font-semibold mb-0.5 ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Artista / Banda
          </label>
          <input
            type="text"
            value={songArtist}
            onChange={(e) => onArtistChange(e.target.value)}
            placeholder="Ex: Chitãozinho & Xororó"
            className={`w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg sm:rounded-xl border focus:outline-hidden focus:ring-2 focus:ring-amber-500 ${
              stageMode 
                ? 'bg-zinc-950 border-zinc-800 text-zinc-100 placeholder-zinc-600' 
                : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
            }`}
          />
        </div>
      </div>

      {/* Editor Header Tools */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
        <label className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
          stageMode ? 'text-zinc-400' : 'text-slate-600'
        }`}>
          <FileText className="w-3.5 h-3.5 text-amber-500" />
          <span>Cole ou Digite sua Cifra</span>
        </label>

        <div className="flex items-center gap-1.5 ml-auto">
          {onOpenCifraClubImport && (
            <button
              onClick={onOpenCifraClubImport}
              className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] font-bold rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-2xs flex items-center gap-1 transition-all cursor-pointer"
              title="Importar cifra do CifraClub"
            >
              <Download className="w-3 h-3" />
              <span>CifraClub</span>
            </button>
          )}

          <button
            onClick={handlePaste}
            className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] font-medium rounded-lg border flex items-center gap-1 transition-colors ${
              stageMode 
                ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-300' 
                : 'border-slate-200 hover:bg-slate-100 text-slate-700'
            }`}
            title="Colar texto"
          >
            <Clipboard className="w-3 h-3 text-blue-500" />
            <span>Colar</span>
          </button>

          {value && (
            <button
              onClick={() => onChange('')}
              className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] font-medium text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors flex items-center gap-1"
              title="Limpar editor"
            >
              <Trash2 className="w-3 h-3" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Cole a cifra aqui... Exemplo:

[Intro] C  G/B  Am  F

C                 G/B
Eu sei que você gosta de cantar
Am                F
E quer mudar o tom pra tocar melhor...`}
          rows={6}
          className={`w-full p-2.5 sm:p-4 font-mono text-xs sm:text-sm rounded-lg sm:rounded-xl border focus:outline-hidden focus:ring-2 focus:ring-amber-500 leading-relaxed resize-y ${
            stageMode
              ? 'bg-zinc-950 border-zinc-800 text-zinc-200 placeholder-zinc-700'
              : 'bg-slate-50/70 border-slate-200 text-slate-800 placeholder-slate-400'
          }`}
        />
      </div>

      {/* Sample Songs Loader (Only if available) */}
      {SAMPLE_SONGS.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-[11px] font-semibold flex items-center gap-1 ${
              stageMode ? 'text-zinc-400' : 'text-slate-500'
            }`}>
              <Sparkles className="w-3 h-3 text-amber-500" />
              Exemplos rápidos:
            </span>
          </div>
          <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-1.5 pb-0.5">
            {SAMPLE_SONGS.map((song) => (
              <button
                key={song.id}
                onClick={() => onSelectSampleSong(song)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-all flex items-center gap-1 shrink-0 ${
                  stageMode
                    ? 'border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-800 text-zinc-300'
                    : 'border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 text-slate-700'
                }`}
              >
                <Music className="w-3 h-3 text-amber-500" />
                <span>{song.title}</span>
                <span className="text-[9px] opacity-60">({song.artist})</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
