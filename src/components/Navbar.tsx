import React from 'react';
import { Music, BookOpen, Sliders, Moon, Sun, Printer, Copy, Check, Guitar, Maximize2, Download, History } from 'lucide-react';

interface NavbarProps {
  stageMode: boolean;
  onToggleStageMode: () => void;
  onOpenSongbook: () => void;
  onOpenCapoModal: () => void;
  onPrint: () => void;
  onCopy: () => void;
  copied: boolean;
  savedSongsCount: number;
  onOpenFullscreen?: () => void;
  onOpenCifraClubImport?: () => void;
  onOpenHistory?: () => void;
  historyCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  stageMode,
  onToggleStageMode,
  onOpenSongbook,
  onOpenCapoModal,
  onPrint,
  onCopy,
  copied,
  savedSongsCount,
  onOpenFullscreen,
  onOpenCifraClubImport,
  onOpenHistory,
  historyCount = 0,
}) => {
  return (
    <header className={`sticky top-0 z-30 transition-colors border-b ${
      stageMode 
        ? 'bg-zinc-950 border-zinc-800 text-zinc-100' 
        : 'bg-white/95 backdrop-blur-md border-slate-200 text-slate-800 shadow-xs'
    }`}>
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-1.5 sm:py-2">
        <div className="flex flex-col items-center sm:items-start gap-1.5">
          {/* Top Row: Logo & Title */}
          <div className="flex items-center gap-1.5">
            <div className={`p-1 rounded-md ${
              stageMode ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-500 text-white shadow-2xs'
            }`}>
              <Music className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <h1 className="text-xs sm:text-sm font-extrabold tracking-tight flex items-center gap-1">
              <span>Transpositor de Cifras</span>
              <span className={`text-[9px] sm:text-[10px] px-1 py-0.1 rounded font-bold ${
                stageMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-800'
              }`}>
                v2.0
              </span>
            </h1>
          </div>

          {/* Row 1: Primary Tools (CifraClub, Capo, Biblioteca, Copiar) */}
          <div className="w-full flex items-center justify-start gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            {onOpenCifraClubImport && (
              <button
                onClick={onOpenCifraClubImport}
                className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-extrabold rounded-md sm:rounded-lg transition-all border shrink-0 cursor-pointer ${
                  stageMode
                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-500/25'
                    : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100 shadow-2xs'
                }`}
                title="Importar cifra do CifraClub"
              >
                <Download className="w-3 h-3 text-amber-500" />
                <span>CifraClub</span>
              </button>
            )}

            <button
              onClick={onOpenCapoModal}
              className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-medium rounded-md sm:rounded-lg border transition-all shrink-0 cursor-pointer ${
                stageMode
                  ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-300'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
              title="Calculadora de Capotasto"
            >
              <Guitar className="w-3 h-3 text-amber-500" />
              <span>Capo</span>
            </button>

            <button
              onClick={onOpenSongbook}
              className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-medium rounded-md sm:rounded-lg border transition-all shrink-0 relative cursor-pointer ${
                stageMode
                  ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-300'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <BookOpen className="w-3 h-3 text-emerald-500" />
              <span>Biblioteca</span>
              {savedSongsCount > 0 && (
                <span className="ml-0.5 bg-emerald-500 text-white text-[8px] font-bold px-1 py-0.1 rounded-full">
                  {savedSongsCount}
                </span>
              )}
            </button>

            <button
              onClick={onCopy}
              className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-medium rounded-md sm:rounded-lg border transition-all shrink-0 cursor-pointer ${
                copied
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : stageMode
                  ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-300'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
              title="Copiar cifra transposta"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 text-blue-500" />}
              <span>{copied ? 'Copiado!' : 'Copiar'}</span>
            </button>
          </div>

          {/* Row 2: Secondary View / Action Tools (Imprimir, Tela Cheia, Palco) underneath */}
          <div className="w-full flex items-center justify-start gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={onPrint}
              className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-medium rounded-md sm:rounded-lg border transition-all shrink-0 cursor-pointer ${
                stageMode
                  ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-300'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
              title="Imprimir cifra"
            >
              <Printer className="w-3 h-3 text-purple-500" />
              <span>Imprimir</span>
            </button>

            {onOpenFullscreen && (
              <button
                onClick={onOpenFullscreen}
                className="flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold rounded-md sm:rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-2xs transition-all active:scale-95 shrink-0 cursor-pointer"
                title="Visualizar a cifra em toda a tela"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Tela Cheia</span>
              </button>
            )}

            {/* Stage Mode Toggle */}
            <button
              onClick={onToggleStageMode}
              className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-semibold rounded-md sm:rounded-lg transition-all shrink-0 cursor-pointer ${
                stageMode
                  ? 'bg-amber-500 text-zinc-950 font-bold'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
              title={stageMode ? 'Desativar Modo Palco' : 'Ativar Modo Palco (Escuro)'}
            >
              {stageMode ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
              <span>{stageMode ? 'Normal' : 'Palco'}</span>
            </button>

            {/* History Button (Beside Palco) */}
            {onOpenHistory && (
              <button
                onClick={onOpenHistory}
                className={`flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-semibold rounded-md sm:rounded-lg border transition-all shrink-0 cursor-pointer relative ${
                  stageMode
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                    : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 shadow-2xs'
                }`}
                title="Ver Histórico de Transposições"
              >
                <History className="w-3 h-3 text-amber-500" />
                <span>Histórico</span>
                {historyCount > 0 && (
                  <span className="ml-0.5 bg-amber-500 text-white text-[8px] font-extrabold px-1 py-0.1 rounded-full">
                    {historyCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
