import React, { useState } from 'react';
import { calculateCapoTransposition, ALL_KEYS } from '../utils/chordTransposer';
import { Guitar, X, Info, HelpCircle } from 'lucide-react';

interface CapoCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  detectedKey: string;
  stageMode: boolean;
  onApplyCapo: (capoFret: number) => void;
}

export const CapoCalculatorModal: React.FC<CapoCalculatorModalProps> = ({
  isOpen,
  onClose,
  detectedKey,
  stageMode,
  onApplyCapo,
}) => {
  const [selectedKey, setSelectedKey] = useState(detectedKey || 'C');
  const [fret, setFret] = useState(2);

  if (!isOpen) return null;

  const { playKey, soundKey } = calculateCapoTransposition(selectedKey, fret);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className={`w-full max-w-lg rounded-2xl border shadow-2xl p-6 transition-colors ${
        stageMode ? 'bg-zinc-950 border-zinc-800 text-zinc-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500/20 text-amber-500 rounded-xl">
              <Guitar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Calculadora de Capotasto</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Descubra qual formato de acorde usar com o capo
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

        <div className="py-6 space-y-6">
          {/* Key selector */}
          <div>
            <label className="block text-xs font-semibold mb-2 uppercase tracking-wider opacity-70">
              Tom Desejado da Música (Som Final):
            </label>
            <select
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className={`w-full p-3 rounded-xl border text-sm font-bold ${
                stageMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              {ALL_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          {/* Fret position picker */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-70">
                Posição do Capotasto (Casa):
              </label>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-500">
                {fret}ª Casa
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={fret}
              onChange={(e) => setFret(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] opacity-50 px-1 mt-1">
              <span>1ª Casa</span>
              <span>5ª Casa</span>
              <span>10ª Casa</span>
            </div>
          </div>

          {/* Result Banner */}
          <div className={`p-4 rounded-xl border text-center space-y-2 ${
            stageMode ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'
          }`}>
            <p className="text-xs font-medium text-slate-600 dark:text-zinc-300">
              Para a música soar no tom <strong className="text-amber-500">{selectedKey}</strong> usando Capotasto na <strong className="text-amber-500">{fret}ª casa</strong>:
            </p>
            <div className="text-xl font-black text-amber-500 pt-1">
              Toque as posições de acorde do tom de: <span className="underline">{playKey}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              onApplyCapo(fret);
              onClose();
            }}
            className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            Aplicar Transposição para Capo na {fret}ª Casa
          </button>
        </div>
      </div>
    </div>
  );
};
