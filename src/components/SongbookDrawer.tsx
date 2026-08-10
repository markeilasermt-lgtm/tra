import React, { useState } from 'react';
import { Song } from '../types';
import { BookOpen, X, Trash2, Plus, Search, Music, ArrowRight, Save } from 'lucide-react';

interface SongbookDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  songs: Song[];
  onLoadSong: (song: Song) => void;
  onSaveCurrentSong: () => void;
  onDeleteSong: (id: string) => void;
  stageMode: boolean;
  currentTitle: string;
}

export const SongbookDrawer: React.FC<SongbookDrawerProps> = ({
  isOpen,
  onClose,
  songs,
  onLoadSong,
  onSaveCurrentSong,
  onDeleteSong,
  stageMode,
  currentTitle,
}) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredSongs = songs.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.artist.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
      <div className={`w-full max-w-md h-full shadow-2xl flex flex-col transition-colors ${
        stageMode ? 'bg-zinc-950 text-zinc-100 border-l border-zinc-800' : 'bg-white text-slate-900'
      }`}>
        {/* Header */}
        <div className={`p-4 sm:p-6 border-b flex items-center justify-between ${
          stageMode ? 'border-zinc-800' : 'border-slate-100'
        }`}>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/20 text-emerald-500 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Minha Biblioteca</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {songs.length} {songs.length === 1 ? 'música salva' : 'músicas salvas'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              stageMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save Current Button */}
        <div className={`p-4 border-b ${stageMode ? 'border-zinc-800 bg-zinc-900/50' : 'border-slate-100 bg-slate-50/80'}`}>
          <button
            onClick={onSaveCurrentSong}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Música Atual no Repertório</span>
          </button>
          {currentTitle && (
            <p className="text-[11px] text-center mt-1.5 opacity-70 truncate">
              Música: "{currentTitle}"
            </p>
          )}
        </div>

        {/* Search Input */}
        <div className="p-4">
          <div className={`flex items-center px-3 py-2 rounded-xl border ${
            stageMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}>
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título ou artista..."
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Songs List */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2">
          {filteredSongs.length === 0 ? (
            <div className="text-center py-12 text-xs opacity-50">
              {search ? 'Nenhuma música encontrada para sua busca.' : 'Sua biblioteca está vazia. Salve músicas para acessar rapidamente depois!'}
            </div>
          ) : (
            filteredSongs.map((song) => (
              <div
                key={song.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 group transition-all ${
                  stageMode
                    ? 'bg-zinc-900 border-zinc-800 hover:border-amber-500/50'
                    : 'bg-white border-slate-200 hover:border-amber-400 shadow-2xs'
                }`}
              >
                <div
                  className="flex-1 cursor-pointer min-w-0"
                  onClick={() => {
                    onLoadSong(song);
                    onClose();
                  }}
                >
                  <div className="font-bold text-xs truncate flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{song.title || 'Sem título'}</span>
                  </div>
                  <div className="text-[11px] opacity-60 truncate mt-0.5">
                    {song.artist || 'Artista desconhecido'} • Tom: <span className="font-bold text-amber-500">{song.originalKey}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onLoadSong(song);
                      onClose();
                    }}
                    className="p-1.5 text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                    title="Carregar música"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteSong(song.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Excluir do repertório"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
