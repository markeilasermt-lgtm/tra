import React, { useState } from 'react';
import { TranspositionHistoryItem } from '../types';
import { History, X, Trash2, Search, Music, ArrowRight, RotateCcw } from 'lucide-react';

interface TranspositionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: TranspositionHistoryItem[];
  onLoadHistoryItem: (item: TranspositionHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  stageMode: boolean;
}

export const TranspositionHistoryDrawer: React.FC<TranspositionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onLoadHistoryItem,
  onDeleteHistoryItem,
  onClearHistory,
  stageMode,
}) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredHistory = history.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.artist.toLowerCase().includes(search.toLowerCase()) ||
      item.originalKey.toLowerCase().includes(search.toLowerCase()) ||
      item.targetKey.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (timestamp: number) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end">
      <div className={`w-full max-w-md h-full shadow-2xl flex flex-col transition-colors ${
        stageMode ? 'bg-zinc-950 text-zinc-100 border-l border-zinc-800' : 'bg-white text-slate-900'
      }`}>
        {/* Header */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between ${
          stageMode ? 'border-zinc-800' : 'border-slate-100'
        }`}>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500/20 text-amber-500 rounded-xl">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Histórico de Transposições</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {history.length} {history.length === 1 ? 'música alterada' : 'músicas alteradas'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              stageMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-600'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clear All History Header Option */}
        {history.length > 0 && (
          <div className={`px-4 py-2.5 border-b flex items-center justify-between ${
            stageMode ? 'border-zinc-800 bg-zinc-900/40' : 'border-slate-100 bg-slate-50'
          }`}>
            <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Registros automáticos das cifras alteradas
            </span>
            <button
              onClick={onClearHistory}
              className="text-[11px] font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar Histórico</span>
            </button>
          </div>
        )}

        {/* Search Input */}
        <div className="p-3 sm:p-4">
          <div className={`flex items-center px-3 py-2 rounded-xl border ${
            stageMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}>
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por música, artista ou tom..."
              className="w-full bg-transparent text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 pb-6 space-y-2">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12 px-4 text-xs opacity-50 space-y-2">
              <History className="w-8 h-8 mx-auto opacity-30" />
              <p>
                {search
                  ? 'Nenhum item encontrado no histórico para esta busca.'
                  : 'Nenhuma transposição no histórico ainda. Quando você mudar o tom de uma música, ela aparecerá aqui!'}
              </p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 group transition-all ${
                  stageMode
                    ? 'bg-zinc-900 border-zinc-800 hover:border-amber-500/50'
                    : 'bg-white border-slate-200 hover:border-amber-400 shadow-2xs'
                }`}
              >
                <div
                  className="flex-1 cursor-pointer min-w-0"
                  onClick={() => {
                    onLoadHistoryItem(item);
                    onClose();
                  }}
                >
                  <div className="font-bold text-xs truncate flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{item.title || 'Sem título'}</span>
                  </div>
                  <div className="text-[11px] opacity-60 truncate mt-0.5">
                    {item.artist || 'Artista desconhecido'}
                  </div>

                  {/* Keys Badges & Timestamp */}
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                      stageMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {item.originalKey} ➔ {item.targetKey}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500">
                      ({item.semitones > 0 ? `+${item.semitones}` : item.semitones} st)
                    </span>
                    <span className="text-[9px] text-slate-400 dark:text-zinc-500 ml-auto">
                      {formatDate(item.timestamp)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onLoadHistoryItem(item);
                      onClose();
                    }}
                    className="p-1.5 text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors cursor-pointer"
                    title="Carregar esta transposição"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteHistoryItem(item.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                    title="Remover do histórico"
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
