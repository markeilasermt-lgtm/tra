import React, { useState } from 'react';
import { TransposeSettings } from '../types';
import { ALL_KEYS, CHROMATIC_SHARPS, semitoneToNote, noteToSemitone } from '../utils/chordTransposer';
import { ArrowLeftRight, RotateCcw, Plus, Minus, Type, Columns, Hash, Music2, Eye, ChevronDown, ChevronUp, Sliders } from 'lucide-react';

interface TransposerControlsProps {
  settings: TransposeSettings;
  detectedKey: string;
  onUpdateSettings: (newSettings: Partial<TransposeSettings>) => void;
  stageMode: boolean;
}

export const TransposerControls: React.FC<TransposerControlsProps> = ({
  settings,
  detectedKey,
  onUpdateSettings,
  stageMode,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Compute target key label from semitones offset and detected original key
  const originalRootMatch = detectedKey.match(/^([A-G](?:#|b)?)(m)?/);
  const originalRoot = originalRootMatch ? originalRootMatch[1] : 'C';
  const isMinorKey = originalRootMatch ? !!originalRootMatch[2] : false;

  const currentSemi = noteToSemitone(originalRoot);
  const targetSemi = (currentSemi + settings.semitones) % 12;
  const computedTargetNote = semitoneToNote(targetSemi, settings.accidentalPref, settings.targetKey);
  const computedTargetKey = `${computedTargetNote}${isMinorKey ? 'm' : ''}`;

  const handleSemitoneChange = (delta: number) => {
    const newSemi = settings.semitones + delta;
    onUpdateSettings({ semitones: newSemi });
  };

  const handleSelectKey = (key: string) => {
    // Calculate semitones difference from original key to chosen key
    const targetRootMatch = key.match(/^([A-G](?:#|b)?)(m)?/);
    if (!targetRootMatch) return;

    const targetRoot = targetRootMatch[1];
    const targetSemiVal = noteToSemitone(targetRoot);
    let diff = targetSemiVal - currentSemi;

    // Normalize diff to -6 to +6 range for shortest transposition path
    if (diff > 6) diff -= 12;
    if (diff < -6) diff += 12;

    onUpdateSettings({
      semitones: diff,
      targetKey: key
    });
  };

  const formatSemitonesText = (semi: number) => {
    if (semi === 0) return 'Tom Original (0)';
    const sign = semi > 0 ? '+' : '';
    const tones = Math.abs(semi) / 2;
    const toneUnit = tones === 1 ? 'tom' : 'tons';
    return `${sign}${semi} semitons (${sign}${tones} ${toneUnit})`;
  };

  return (
    <div className={`rounded-xl sm:rounded-2xl transition-all border shadow-2xs overflow-hidden ${
      stageMode 
        ? 'bg-zinc-900 border-zinc-800 text-zinc-100' 
        : 'bg-white border-slate-200/80 text-slate-800'
    }`}>
      {/* Retractable Top Bar Toggle */}
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={`px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between cursor-pointer transition-colors border-b select-none ${
          stageMode 
            ? 'bg-zinc-950/80 border-zinc-800/80 hover:bg-zinc-800/50' 
            : 'bg-slate-50/90 border-slate-200/60 hover:bg-slate-100/70'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <div className="p-1 rounded-md bg-amber-500/15 text-amber-500 shrink-0">
            <Sliders className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-zinc-200 shrink-0">
            Painel de Tom
          </span>

          {/* Quick Summary Badge when collapsed or expanded */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
              stageMode ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-900'
            }`}>
              {detectedKey || 'C'} ➔ {computedTargetKey}
            </span>

            {settings.semitones !== 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                {settings.semitones > 0 ? `+${settings.semitones}` : settings.semitones} st
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsCollapsed(!isCollapsed);
          }}
          className={`flex items-center gap-1 px-2 py-0.5 text-[11px] font-extrabold rounded-md transition-all shrink-0 cursor-pointer ${
            isCollapsed
              ? 'bg-amber-500 text-white shadow-2xs'
              : stageMode ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/60'
          }`}
        >
          <span className="hidden xs:inline">{isCollapsed ? 'Expandir' : 'Recolher'}</span>
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Main Controls Body (Collapsible) */}
      {!isCollapsed && (
        <div className="p-3 sm:p-5 space-y-3">
          {/* Primary Key Selector Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 items-center">
        {/* Original Key & Target Key Selector */}
        <div className="lg:col-span-6 flex items-center gap-2">
          <div className="flex-1">
            <label className={`block text-[10px] sm:text-xs font-bold mb-0.5 uppercase tracking-wider ${
              stageMode ? 'text-zinc-400' : 'text-slate-500'
            }`}>
              Tom Original
            </label>
            <div className={`px-2.5 py-1.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-black flex items-center justify-between border ${
              stageMode ? 'bg-zinc-950 border-zinc-800 text-amber-400' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}>
              <span className="flex items-center gap-1">
                <Music2 className="w-3.5 h-3.5 text-amber-500" />
                {detectedKey || 'C'}
              </span>
              <span className="text-[9px] font-normal px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                Detectado
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center pt-4 shrink-0">
            <ArrowLeftRight className={`w-4 h-4 ${stageMode ? 'text-zinc-500' : 'text-slate-400'}`} />
          </div>

          <div className="flex-1">
            <label className={`block text-[10px] sm:text-xs font-bold mb-0.5 uppercase tracking-wider ${
              stageMode ? 'text-zinc-400' : 'text-slate-500'
            }`}>
              Tom Desejado
            </label>
            <select
              value={computedTargetKey}
              onChange={(e) => handleSelectKey(e.target.value)}
              className={`w-full px-2.5 py-1.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-black border transition-colors cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-amber-500 ${
                stageMode 
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' 
                  : 'bg-amber-500 border-amber-600 text-white shadow-2xs'
              }`}
            >
              <optgroup label="Tonalidades Principais">
                {ALL_KEYS.map((k) => (
                  <option key={k} value={k} className="bg-slate-900 text-white font-medium">
                    {k} {k === detectedKey ? '(Original)' : ''}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Semitones Stepper (+/-) */}
        <div className="lg:col-span-6 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 justify-end">
          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2">
            <span className={`text-[11px] sm:text-xs font-semibold ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Transposição:
            </span>
            <span className={`text-[11px] sm:text-xs font-extrabold px-2 py-0.5 rounded-full ${
              settings.semitones === 0
                ? stageMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-100 text-slate-700'
                : 'bg-amber-500/20 text-amber-500 font-bold'
            }`}>
              {formatSemitonesText(settings.semitones)}
            </span>
          </div>

          <div className="flex items-center gap-1 w-full sm:w-auto justify-between sm:justify-end">
            <button
              onClick={() => handleSemitoneChange(-2)}
              className={`flex-1 sm:flex-initial px-2 py-1 text-xs font-bold rounded-lg border transition-all ${
                stageMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700' : 'bg-slate-100 border-slate-200 hover:bg-slate-200'
              }`}
              title="Abaixar 1 Tom (-2 semitons)"
            >
              -1 Tom
            </button>

            <button
              onClick={() => handleSemitoneChange(-1)}
              className={`p-1.5 sm:p-2 rounded-lg border font-bold transition-all ${
                stageMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700' : 'bg-slate-100 border-slate-200 hover:bg-slate-200'
              }`}
              title="Abaixar 1/2 Tom (-1 semitom)"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onUpdateSettings({ semitones: 0 })}
              className={`px-2.5 py-1 text-xs font-extrabold rounded-lg border transition-all flex items-center gap-1 ${
                settings.semitones === 0
                  ? 'opacity-50 cursor-not-allowed'
                  : 'bg-amber-500 text-white border-amber-600 hover:bg-amber-600'
              }`}
              disabled={settings.semitones === 0}
              title="Voltar ao tom original"
            >
              <RotateCcw className="w-3 h-3" />
              <span>0</span>
            </button>

            <button
              onClick={() => handleSemitoneChange(1)}
              className={`p-1.5 sm:p-2 rounded-lg border font-bold transition-all ${
                stageMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700' : 'bg-slate-100 border-slate-200 hover:bg-slate-200'
              }`}
              title="Aumentar 1/2 Tom (+1 semitom)"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => handleSemitoneChange(2)}
              className={`flex-1 sm:flex-initial px-2 py-1 text-xs font-bold rounded-lg border transition-all ${
                stageMode ? 'bg-zinc-800 border-zinc-700 hover:bg-zinc-700' : 'bg-slate-100 border-slate-200 hover:bg-slate-200'
              }`}
              title="Aumentar 1 Tom (+2 semitons)"
            >
              +1 Tom
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Customization Bar */}
      <div className={`mt-2.5 pt-2.5 border-t grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 items-center text-xs ${
        stageMode ? 'border-zinc-800' : 'border-slate-100'
      }`}>
        {/* Accidental Pref Toggle */}
        <div>
          <label className={`block mb-1 font-medium ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Acidentes
          </label>
          <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800">
            {[
              { id: 'auto', label: 'Auto' },
              { id: 'sharp', label: '♯ Sust' },
              { id: 'flat', label: '♭ Bem' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => onUpdateSettings({ accidentalPref: item.id as any })}
                className={`flex-1 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  settings.accidentalPref === item.id
                    ? 'bg-amber-500 text-white'
                    : stageMode
                    ? 'bg-zinc-950 text-zinc-400 hover:bg-zinc-800'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
                title={item.id === 'auto' ? 'Automático por escala' : item.id === 'sharp' ? 'Sempre Sustenidos (♯)' : 'Sempre Bemoises (♭)'}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notation System */}
        <div>
          <label className={`block mb-1 font-medium ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Nomenclatura
          </label>
          <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800">
            <button
              onClick={() => onUpdateSettings({ notation: 'standard' })}
              className={`flex-1 py-1 font-semibold text-[11px] ${
                settings.notation === 'standard'
                  ? 'bg-amber-500 text-white'
                  : stageMode ? 'bg-zinc-950 text-zinc-400' : 'bg-slate-50 text-slate-600'
              }`}
            >
              C, D, E
            </button>
            <button
              onClick={() => onUpdateSettings({ notation: 'solfege' })}
              className={`flex-1 py-1 font-semibold text-[11px] ${
                settings.notation === 'solfege'
                  ? 'bg-amber-500 text-white'
                  : stageMode ? 'bg-zinc-950 text-zinc-400' : 'bg-slate-50 text-slate-600'
              }`}
            >
              Dó, Ré, Mí
            </button>
          </div>
        </div>

        {/* Font Size */}
        <div>
          <label className={`block mb-1 font-medium ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Tamanho da Fonte
          </label>
          <div className="flex items-center gap-1">
            {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
              <button
                key={size}
                onClick={() => onUpdateSettings({ fontSize: size })}
                className={`flex-1 py-1 font-bold rounded border uppercase text-[10px] ${
                  settings.fontSize === size
                    ? 'bg-amber-500 text-white border-amber-600'
                    : stageMode ? 'border-zinc-800 text-zinc-400 hover:bg-zinc-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Column View */}
        <div>
          <label className={`block mb-1 font-medium ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Colunas
          </label>
          <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800">
            <button
              onClick={() => onUpdateSettings({ columns: 1 })}
              className={`flex-1 py-1 font-semibold text-[11px] flex items-center justify-center gap-1 ${
                settings.columns === 1
                  ? 'bg-amber-500 text-white'
                  : stageMode ? 'bg-zinc-950 text-zinc-400' : 'bg-slate-50 text-slate-600'
              }`}
            >
              1 Coluna
            </button>
            <button
              onClick={() => onUpdateSettings({ columns: 2 })}
              className={`flex-1 py-1 font-semibold text-[11px] flex items-center justify-center gap-1 ${
                settings.columns === 2
                  ? 'bg-amber-500 text-white'
                  : stageMode ? 'bg-zinc-950 text-zinc-400' : 'bg-slate-50 text-slate-600'
              }`}
            >
              2 Colunas
            </button>
          </div>
        </div>

        {/* Highlight Chords toggle */}
        <div>
          <label className={`block mb-1 font-medium ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Destaque
          </label>
          <button
            onClick={() => onUpdateSettings({ highlightChords: !settings.highlightChords })}
            className={`w-full py-1.5 px-2 rounded-lg font-semibold text-[11px] border flex items-center justify-center gap-1.5 transition-colors ${
              settings.highlightChords
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40'
                : stageMode ? 'border-zinc-800 text-zinc-400' : 'border-slate-200 text-slate-600'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{settings.highlightChords ? 'Colorido' : 'Simples'}</span>
          </button>
        </div>

        {/* Inline brackets view toggle */}
        <div>
          <label className={`block mb-1 font-medium ${stageMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Formato
          </label>
          <button
            onClick={() => onUpdateSettings({ inlineBrackets: !settings.inlineBrackets })}
            className={`w-full py-1.5 px-2 rounded-lg font-semibold text-[11px] border flex items-center justify-center gap-1.5 transition-colors ${
              settings.inlineBrackets
                ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/40'
                : stageMode ? 'border-zinc-800 text-zinc-400' : 'border-slate-200 text-slate-600'
            }`}
          >
            <span>{settings.inlineBrackets ? 'Em Colchetes [G]' : 'Linhas Sobrepostas'}</span>
          </button>
        </div>
      </div>
        </div>
      )}
    </div>
  );
};
