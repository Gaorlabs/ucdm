import React, { useState } from 'react';
import { Book, CheckCircle2, ChevronRight, Clock, ChevronDown, BookOpen } from 'lucide-react';
import { LibroData, SectionReadingState } from '../types';

interface LibraryViewProps {
  bookData: LibroData | null;
  readingProgress: Record<string, SectionReadingState>;
  onSelectSection: (partId: string, sectionIndex: number, subIndex?: number) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  bookData,
  readingProgress,
  onSelectSection,
}) => {
  const [selectedPartId, setSelectedPartId] = useState<string>('texto');
  const [expandedChapterIndex, setExpandedChapterIndex] = useState<number | null>(null);

  if (!bookData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
      </div>
    );
  }

  const activePart = bookData.partes.find((p) => p.id === selectedPartId) || bookData.partes[0];

  const toggleExpand = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedChapterIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8 py-6 pb-24 sm:pb-12">
      {/* Encabezado */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-300 mb-2">
          <Book className="h-3.5 w-3.5 text-amber-500" />
          <span>Biblioteca Canónica</span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold app-text">
          Índice y Estructura
        </h2>
        <p className="mt-1 text-xs sm:text-sm app-text-muted">
          Capítulos organizados en partes breves de 3 a 5 minutos para una lectura clara y sin fatiga.
        </p>
      </div>

      {/* Tabs de Partes / Tomos */}
      <div className="mb-6 flex gap-2 border-b app-border pb-2 overflow-x-auto no-scrollbar">
        {bookData.partes.map((p) => {
          const isSelected = selectedPartId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                setSelectedPartId(p.id);
                setExpandedChapterIndex(null);
              }}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                  : 'app-surface app-text-muted hover:app-surface-elevated hover:app-text border app-border'
              }`}
            >
              <span>{p.titulo}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  isSelected ? 'bg-slate-950/20 text-slate-950 font-bold' : 'app-surface-elevated app-text-muted'
                }`}
              >
                {p.secciones.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid de Secciones de la Parte Seleccionada */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activePart.secciones.map((sec, idx) => {
          const key = `${activePart.id}_${idx}`;
          const progress = readingProgress[key];
          const isCompleted = progress?.completed || (progress?.scrollPercent ?? 0) >= 90;
          const pct = Math.round(progress?.scrollPercent || 0);
          const hasMultipleParts = sec.subsecciones && sec.subsecciones.length > 1;
          const isExpanded = expandedChapterIndex === idx;
          const activeSubIndex = progress?.subIndex ?? 0;

          return (
            <div
              key={idx}
              className="group relative flex flex-col justify-between rounded-2xl border app-border app-surface p-5 text-left transition-all duration-300 hover:border-amber-500/40 hover:app-surface-elevated hover:shadow-xl cursor-pointer shadow-sm"
              onClick={() => onSelectSection(activePart.id, idx, activeSubIndex)}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                    SECCIÓN {idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    {hasMultipleParts && (
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-400/10 rounded px-1.5 py-0.5">
                        {sec.subsecciones?.length} partes
                      </span>
                    )}
                    {isCompleted && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-500 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Completado</span>
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-display text-base font-bold app-text group-hover:text-amber-600 dark:group-hover:text-amber-200 transition-colors line-clamp-2">
                  {sec.titulo}
                </h3>

                {/* Subparte activa si existe progreso */}
                {hasMultipleParts && progress?.subTitle && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-600 dark:text-amber-300">
                    <BookOpen className="h-3 w-3" />
                    <span className="truncate max-w-[200px]">
                      Parte {activeSubIndex + 1}: {progress.subTitle}
                    </span>
                  </div>
                )}

                <p className="mt-2 font-reader-serif text-xs app-text-muted line-clamp-3 leading-relaxed">
                  {(sec.md || '').replace(/[#*`_]/g, '').trim()}
                </p>

                {/* Desglose de partes clickeables si tiene múltiples partes */}
                {hasMultipleParts && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={(e) => toggleExpand(idx, e)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <span>{isExpanded ? 'Ocultar partes' : `Ver ${sec.subsecciones?.length} partes`}</span>
                      {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    </button>

                    {isExpanded && (
                      <div
                        className="mt-2 space-y-1 rounded-xl bg-black/5 dark:bg-black/20 p-2 max-h-48 overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {sec.subsecciones?.map((sub, sIdx) => {
                          const subKey = `${activePart.id}_${idx}_${sIdx}`;
                          const subProg = readingProgress[subKey];
                          const subDone = subProg?.completed || (subProg?.scrollPercent ?? 0) >= 90;
                          return (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => onSelectSection(activePart.id, idx, sIdx)}
                              className="flex w-full items-center justify-between rounded-lg p-1.5 text-left text-xs app-text hover:bg-amber-500/20 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-1.5 min-w-0 pr-2">
                                <span className="font-bold text-[10px] text-amber-600 dark:text-amber-400 shrink-0">
                                  P.{sIdx + 1}
                                </span>
                                <span className="truncate font-medium">{sub.subTitle}</span>
                              </div>
                              <span className="text-[10px] app-text-dim shrink-0">
                                {subDone ? '✓' : `${sub.minutosLectura}m`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t app-border">
                <div className="flex items-center justify-between text-xs app-text-muted mb-2">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 app-text-dim" />
                    {sec.minutosLectura || 3} min
                  </span>
                  {pct > 0 ? (
                    <span className="text-amber-600 dark:text-amber-400 font-semibold">{pct}%</span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform flex items-center font-medium">
                      Leer <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>

                {/* Barra de progreso */}
                <div className="h-1.5 w-full rounded-full app-surface-elevated overflow-hidden">
                  <div
                    className={`h-full ${
                      isCompleted ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-gradient-to-r from-amber-500 to-amber-300'
                    } transition-all duration-300`}
                    style={{ width: `${isCompleted ? 100 : pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
