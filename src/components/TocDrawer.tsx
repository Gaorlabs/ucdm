import React, { useState } from 'react';
import { X, Search, BookOpen, ChevronRight, ChevronDown, Clock } from 'lucide-react';
import { LibroData } from '../types';

interface TocDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookData: LibroData | null;
  currentPartId: string;
  currentSectionIndex: number;
  currentSubIndex?: number;
  onSelectSection: (partId: string, sectionIndex: number, subIndex?: number) => void;
}

export const TocDrawer: React.FC<TocDrawerProps> = ({
  isOpen,
  onClose,
  bookData,
  currentPartId,
  currentSectionIndex,
  currentSubIndex = 0,
  onSelectSection,
}) => {
  const [activeTab, setActiveTab] = useState<string>(currentPartId);
  const [filterText, setFilterText] = useState<string>('');
  // Set de capítulos expandidos (por defecto el capítulo actualmente activo está expandido)
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>({
    [currentSectionIndex]: true,
  });

  if (!isOpen || !bookData) return null;

  const currentPart = bookData.partes.find((p) => p.id === activeTab) || bookData.partes[0];

  const toggleChapter = (index: number) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const filteredSections = currentPart.secciones
    .map((s, idx) => ({ ...s, originalIndex: idx }))
    .filter((s) => {
      const matchTitle = s.titulo.toLowerCase().includes(filterText.toLowerCase());
      const matchSub = (s.subsecciones || []).some((sub) =>
        sub.subTitle.toLowerCase().includes(filterText.toLowerCase())
      );
      return matchTitle || matchSub;
    });

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative h-full w-full max-w-md border-r app-border app-surface shadow-2xl flex flex-col transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between border-b app-border px-5 py-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-amber-500" />
            <h3 className="font-display text-base font-semibold app-text">Índice del Libro</h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg app-text-muted hover:app-surface-elevated hover:app-text transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selector de Tomo (Texto, Ejercicios, Manual) */}
        <div className="flex border-b app-border p-2 gap-1 overflow-x-auto no-scrollbar">
          {bookData.partes.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setActiveTab(p.id);
                setExpandedChapters({});
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === p.id
                  ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                  : 'app-text-muted hover:app-text hover:app-surface-elevated'
              }`}
            >
              {p.titulo}
            </button>
          ))}
        </div>

        {/* Buscador rápido en el índice */}
        <div className="p-3 border-b app-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 app-text-dim" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={`Filtrar en ${currentPart.titulo}...`}
              className="w-full rounded-xl border app-border app-input py-2 pl-9 pr-3 text-xs app-text placeholder:text-slate-400 focus:border-amber-400 focus:outline-none transition"
            />
          </div>
        </div>

        {/* Lista jerárquica de Capítulos y Partes */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {filteredSections.map((sec) => {
            const hasMultipleSubs = sec.subsecciones && sec.subsecciones.length > 1;
            const isChapterActive = activeTab === currentPartId && sec.originalIndex === currentSectionIndex;
            const isExpanded = filterText.length > 0 || expandedChapters[sec.originalIndex] || (isChapterActive && expandedChapters[sec.originalIndex] !== false);

            if (!hasMultipleSubs) {
              // Sección simple de 1 sola parte (ej. Lecciones o Introducciones)
              return (
                <button
                  key={sec.originalIndex}
                  onClick={() => {
                    onSelectSection(activeTab, sec.originalIndex, 0);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl p-3 text-left transition-all cursor-pointer ${
                    isChapterActive
                      ? 'border border-amber-400/40 bg-amber-400/15 text-amber-700 dark:text-amber-200 font-bold'
                      : 'app-text hover:app-surface-elevated'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className={`text-[11px] font-mono shrink-0 ${isChapterActive ? 'text-amber-600 dark:text-amber-400 font-bold' : 'app-text-dim'}`}>
                      {String(sec.originalIndex + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs sm:text-sm truncate font-medium">{sec.titulo}</span>
                  </div>
                  <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isChapterActive ? 'text-amber-500' : 'app-text-dim'}`} />
                </button>
              );
            }

            // Capítulo con múltiples subpartes (Acordeón elegante)
            return (
              <div
                key={sec.originalIndex}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isChapterActive
                    ? 'border-amber-500/30 app-surface-elevated shadow-xs'
                    : 'app-border app-surface'
                }`}
              >
                {/* Cabecera del Capítulo */}
                <button
                  onClick={() => toggleChapter(sec.originalIndex)}
                  className="flex w-full items-center justify-between p-3 text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <span className={`text-[11px] font-mono shrink-0 ${isChapterActive ? 'text-amber-600 dark:text-amber-400 font-bold' : 'app-text-dim'}`}>
                      {String(sec.originalIndex + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-bold app-text block truncate">
                        {sec.titulo}
                      </span>
                      <span className="text-[10px] app-text-dim block">
                        {sec.subsecciones?.length} partes • {sec.minutosLectura} min total
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                      {sec.subsecciones?.length} partes
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 app-text-dim" />
                    ) : (
                      <ChevronRight className="h-4 w-4 app-text-dim" />
                    )}
                  </div>
                </button>

                {/* Subpartes desplegables */}
                {isExpanded && (
                  <div className="border-t app-border bg-black/5 dark:bg-black/20 p-1.5 space-y-1">
                    {sec.subsecciones?.map((sub, sIdx) => {
                      const isSubActive = isChapterActive && sIdx === currentSubIndex;
                      return (
                        <button
                          key={sIdx}
                          onClick={() => {
                            onSelectSection(activeTab, sec.originalIndex, sIdx);
                            onClose();
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all cursor-pointer ${
                            isSubActive
                              ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                              : 'app-text hover:app-surface-elevated'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 pr-2">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              isSubActive ? 'bg-slate-950/20 text-slate-950' : 'app-surface-elevated text-amber-600 dark:text-amber-400'
                            }`}>
                              P.{sIdx + 1}
                            </span>
                            <span className="text-xs truncate font-medium">{sub.subTitle}</span>
                          </div>
                          <span className={`text-[10px] flex items-center gap-1 shrink-0 ${
                            isSubActive ? 'text-slate-950/80' : 'app-text-dim'
                          }`}>
                            <Clock className="h-2.5 w-2.5" />
                            {sub.minutosLectura}m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {filteredSections.length === 0 && (
            <div className="py-8 text-center text-xs app-text-muted">
              No se encontraron secciones coincidentes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
