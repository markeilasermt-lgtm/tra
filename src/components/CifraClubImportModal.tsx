import React, { useState } from 'react';
import {
  X,
  Search,
  Link as LinkIcon,
  Download,
  Loader2,
  Sparkles,
  Music,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { fetchCifraSong } from '../utils/cifraClubImporter';

interface CifraClubImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (song: {
    title: string;
    artist: string;
    key: string;
    cifra: string;
  }) => void;
}

interface SearchResult {
  title: string;
  artist: string;
  url: string;
  key?: string;
}

const POPULAR_SUGGESTIONS = [
  { title: 'Tempo Perdido', artist: 'Legião Urbana', url: 'https://www.cifraclub.com.br/legiao-urbana/tempo-perdido/' },
  { title: 'Evidências', artist: 'Chitãozinho & Xororó', url: 'https://www.cifraclub.com.br/chitaozinho-e-xororo/evidencias/' },
  { title: 'Trem do Pantanal', artist: 'Almir Sater', url: 'https://www.cifraclub.com.br/almir-sater/trem-do-pantanal/' },
  { title: 'Trevo (Tu)', artist: 'Anavitória', url: 'https://www.cifraclub.com.br/anavitoria/trevo-tu/' },
  { title: 'Primeiros Erros', artist: 'Capital Inicial', url: 'https://www.cifraclub.com.br/capital-inicial/primeiros-erros/' },
  { title: 'Vou Deixar', artist: 'Skank', url: 'https://www.cifraclub.com.br/skank/vou-deixar/' },
];

export const CifraClubImportModal: React.FC<CifraClubImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'search' | 'url'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importingUrl, setImportingUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  // Handle CifraClub Search
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    // If query looks like a link or path, fetch it directly
    if (query.includes('cifraclub.com.br') || query.startsWith('http://') || query.startsWith('https://') || query.startsWith('www.')) {
      handleFetchUrl(query);
      return;
    }

    setIsSearching(true);
    setErrorMsg(null);
    setSearchResults([]);

    try {
      const res = await fetch(`/api/cifraclub/search?q=${encodeURIComponent(query)}`);
      const text = await res.text();
      let data: any = null;
      if (text.trim().startsWith('{')) {
        try {
          data = JSON.parse(text);
        } catch {}
      }

      if (data && res.ok && data.results && data.results.length > 0) {
        setSearchResults(data.results);
      } else {
        // Fallback for static hosting / no search endpoint
        const words = query.toLowerCase().split(/\s+/);
        const slugified = query.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        const fallbackResults: SearchResult[] = [];

        if (words.length >= 2) {
          const artist = words[0];
          const song = words.slice(1).join('-');
          fallbackResults.push({
            title: query,
            artist: words[0].toUpperCase(),
            url: `https://www.cifraclub.com.br/${artist}/${song}/`
          });
        }
        fallbackResults.push({
          title: query,
          artist: 'CifraClub',
          url: `https://www.cifraclub.com.br/${slugified}/`
        });

        setSearchResults(fallbackResults);
      }
    } catch (err: any) {
      console.error('Search error:', err);
      // Fallback link creation
      const slugified = query.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      setSearchResults([{
        title: query,
        artist: 'CifraClub',
        url: `https://www.cifraclub.com.br/${slugified}/`
      }]);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle Fetch Song from URL
  const handleFetchUrl = async (targetUrl: string) => {
    setIsImporting(true);
    setImportingUrl(targetUrl);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const songData = await fetchCifraSong(targetUrl);

      setSuccessMsg(`"${songData.title}" importada com sucesso!`);

      setTimeout(() => {
        onImportSuccess({
          title: songData.title,
          artist: songData.artist,
          key: songData.key,
          cifra: songData.cifra,
        });
        onClose();
      }, 500);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Erro ao importar cifra do CifraClub. Verifique se o link está correto.');
    } finally {
      setIsImporting(false);
      setImportingUrl(null);
    }
  };

  const handleDirectUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    handleFetchUrl(urlInput.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50/50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/20">
              <Download className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                Importar do CifraClub
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  Online
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-0.5">
                Busque músicas ou cole o link do cifraclub.com.br para carregar a cifra
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-zinc-800 px-6 pt-3 bg-slate-50/30 dark:bg-zinc-900/30">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'search'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-extrabold'
                : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Buscar Cifra</span>
          </button>
          <button
            onClick={() => setActiveTab('url')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'url'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 font-extrabold'
                : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            <span>Colar Link Direto</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Notification Messages */}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'search' && (
            <div className="space-y-6">
              {/* Search Form */}
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ex: Legião Urbana Tempo Perdido, Evidências..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/40 text-slate-900 dark:text-zinc-100 font-medium"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || !searchQuery.trim()}
                  className="px-5 py-2.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>Buscar</span>
                </button>
              </form>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-1">
                    Resultados Encontrados no CifraClub ({searchResults.length})
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-zinc-800 border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
                    {searchResults.map((item, index) => (
                      <div
                        key={index}
                        className="p-3.5 flex items-center justify-between hover:bg-amber-500/5 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0 pr-3">
                          <div className="p-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-amber-500 shrink-0">
                            <Music className="w-4 h-4" />
                          </div>
                          <div className="truncate">
                            <h4 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100 truncate">
                              {item.title}
                            </h4>
                            <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400 truncate">
                              {item.artist}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleFetchUrl(item.url)}
                          disabled={isImporting && importingUrl === item.url}
                          className="px-3.5 py-1.5 text-xs font-extrabold bg-amber-500 hover:bg-amber-600 text-white rounded-xl transition-all shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
                        >
                          {isImporting && importingUrl === item.url ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Carregando...</span>
                            </>
                          ) : (
                            <>
                              <span>Importar</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Suggestions */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Sugestões Populares CifraClub</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {POPULAR_SUGGESTIONS.map((song, i) => (
                    <button
                      key={i}
                      onClick={() => handleFetchUrl(song.url)}
                      disabled={isImporting && importingUrl === song.url}
                      className="p-3 text-left border border-slate-200 dark:border-zinc-800 rounded-xl hover:border-amber-500/50 hover:bg-amber-500/5 transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="text-xs font-black text-slate-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 truncate">
                          {song.title}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate">
                          {song.artist}
                        </div>
                      </div>
                      {isImporting && importingUrl === song.url ? (
                        <Loader2 className="w-4 h-4 text-amber-500 animate-spin shrink-0" />
                      ) : (
                        <Download className="w-4 h-4 text-slate-400 group-hover:text-amber-500 shrink-0 transition-colors" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-5">
              <form onSubmit={handleDirectUrlSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-500 dark:text-zinc-400 mb-2">
                    Link da Cifra no CifraClub
                  </label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://www.cifraclub.com.br/nome-do-artista/nome-da-musica/"
                      className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/40 text-slate-900 dark:text-zinc-100 font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isImporting || !urlInput.trim()}
                  className="w-full py-3 text-sm font-black bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Extraindo Cifra do CifraClub...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Importar Cifra</span>
                    </>
                  )}
                </button>
              </form>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-slate-600 dark:text-zinc-300 space-y-1.5">
                <span className="font-bold text-amber-700 dark:text-amber-400 block">Dica:</span>
                <p>
                  Acesse <a href="https://www.cifraclub.com.br" target="_blank" rel="noreferrer" className="underline font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 inline-flex items-center gap-1">cifraclub.com.br <ExternalLink className="w-3 h-3" /></a>, escolha qualquer música, copie o link do navegador e cole na caixa acima. O app extrai o tom, artista e todos os acordes formatados para transposição instantânea!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-200/60 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
