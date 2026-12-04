import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, X, BookOpen, ChevronRight, Sparkles, Filter } from 'lucide-react';
import { SearchResult } from '../types';
import * as bookService from '../services/bookService';

interface SearchViewProps {
  onSelectSection: (partId: string, sectionIndex: number, subIndex?: number) => void;
  onClose?: () => void;
}

const POPULAR_SEARCHES = ['Milagro', 'Perdón', 'Expiación', 'Miedo', 'Paz de Dios', 'Espíritu Santo', 'Separación'];

export const SearchView: React.FC<SearchViewProps> = ({ onSelectSection, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedPartFilter, setSelectedPartFilter] = useState<string>('all');

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const found = await bookService.searchBook(query);
        setResults(found);
      } catch (e) {
        console.error(e);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  // Filtrar resultados por parte seleccionada si no es 'all'
  const filteredResults = selectedPartFilter === 'all'
    ? results
    : results.filter((r) => r.partId === selectedPartFilter);

  // Helper para resaltar la palabra buscada en el snippet
  const highlightMatches = (text: string, term: string) => {
    if (!term.trim()) return text;
    const parts = text.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <mark key={i} className="rounded-sm bg-amber-400/40 text-amber-900 dark:text-amber-200 px-1 py-0.5 font-semibold">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 pb-24 sm:pb-12">
      {/* Encabezado */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold app-text">Búsqueda en el Texto</h2>
          <p className="mt-1 text-xs sm:text-sm app-text-muted">
            Explora temas, conceptos y principios a lo largo de toda la obra.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl app-surface-elevated app-text-muted hover:app-text"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Barra de entrada de búsqueda */}
      <div className="relative mb-4">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-amber-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Escribe una palabra o frase (ej: amor perfecto, perdón, tiempo)..."
          className="w-full rounded-2xl border app-border app-input py-3.5 pl-12 pr-12 text-sm sm:text-base app-text placeholder:text-slate-400 shadow-inner focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20 transition"
          autoFocus
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full app-surface-elevated app-text-muted hover:app-text"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Sugerencias rápidas si no ha escrito */}
      {!query && (
        <div className="mb-8 rounded-2xl border app-border app-card p-4">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider app-text-muted mb-3">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Términos Frecuentes
          </span>
          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                onClick={() => setQuery(term)}
                className="rounded-xl border app-border app-surface-elevated px-3 py-1.5 text-xs font-medium app-text-muted hover:border-amber-400/50 hover:app-surface hover:text-amber-600 dark:hover:text-amber-200 transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filtros de partes si hay resultados */}
      {results.length > 0 && (
        <div className="mb-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <Filter className="h-3.5 w-3.5 app-text-muted shrink-0" />
          <button
            onClick={() => setSelectedPartFilter('all')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
              selectedPartFilter === 'all'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'app-surface-elevated app-text-muted hover:app-text'
            }`}
          >
            Todos ({results.length})
          </button>
          <button
            onClick={() => setSelectedPartFilter('texto')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
              selectedPartFilter === 'texto'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'app-surface-elevated app-text-muted hover:app-text'
            }`}
          >
            Texto ({results.filter((r) => r.partId === 'texto').length})
          </button>
          <button
            onClick={() => setSelectedPartFilter('ejercicios')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
              selectedPartFilter === 'ejercicios'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'app-surface-elevated app-text-muted hover:app-text'
            }`}
          >
            Libro de Ejercicios ({results.filter((r) => r.partId === 'ejercicios').length})
          </button>
          <button
            onClick={() => setSelectedPartFilter('manual')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
              selectedPartFilter === 'manual'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'app-surface-elevated app-text-muted hover:app-text'
            }`}
          >
            Manual ({results.filter((r) => r.partId === 'manual').length})
          </button>
        </div>
      )}

      {/* Indicador de carga */}
      {isSearching && (
        <div className="py-12 text-center text-sm app-text-muted">
          <div className="mx-auto mb-2 h-6 w-6 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
          Buscando en el libro completo...
        </div>
      )}

      {/* Lista de resultados */}
      {!isSearching && query.trim().length >= 2 && filteredResults.length > 0 && (
        <div className="space-y-3">
          <span className="text-xs app-text-muted block mb-2">
            Se encontraron {filteredResults.length} {filteredResults.length === 1 ? 'coincidencia' : 'coincidencias'}:
          </span>
          {filteredResults.map((item, idx) => (
            <button
              key={`${item.partId}_${item.sectionIndex}_${item.subIndex ?? 0}_${idx}`}
              onClick={() => onSelectSection(item.partId, item.sectionIndex, item.subIndex || 0)}
              className="group flex w-full flex-col rounded-2xl border app-border app-surface p-4 text-left transition-all duration-200 hover:border-amber-500/40 hover:app-surface-elevated hover:shadow-lg active:scale-[0.99] cursor-pointer shadow-sm"
            >
              <div className="flex items-center justify-between w-full mb-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300 uppercase">
                    {item.partTitle}
                  </span>
                  {item.subTitle && item.subTitle !== item.sectionTitle && (
                    <span className="inline-flex rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                      Parte {(item.subIndex ?? 0) + 1}
                    </span>
                  )}
                  <h3 className="font-display text-sm sm:text-base font-bold app-text group-hover:text-amber-600 dark:group-hover:text-amber-200 transition-colors">
                    {item.subTitle && item.subTitle !== item.sectionTitle
                      ? `${item.sectionTitle}: ${item.subTitle}`
                      : highlightMatches(item.sectionTitle, query)}
                  </h3>
                </div>
                <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-semibold shrink-0">
                  <span>{item.matchCount} {item.matchCount === 1 ? 'vez' : 'veces'}</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>

              <p className="font-reader-serif text-xs sm:text-sm app-text-muted leading-relaxed group-hover:app-text">
                {highlightMatches(item.snippet, query)}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Sin resultados */}
      {!isSearching && query.trim().length >= 2 && filteredResults.length === 0 && (
        <div className="py-16 text-center">
          <BookOpen className="mx-auto h-10 w-10 app-text-dim mb-3" />
          <h3 className="font-display text-base font-semibold app-text">
            No se encontraron coincidencias para &ldquo;{query}&rdquo;
          </h3>
          <p className="mt-1 text-xs app-text-muted">
            Prueba a buscar sinónimos o términos más generales como &ldquo;amor&rdquo;, &ldquo;Dios&rdquo; o &ldquo;paz&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
};
