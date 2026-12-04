import React, { useState, useEffect } from 'react';
import { Bookmark, Highlighter, StickyNote, Trash2, ChevronRight, Clock, BookOpen } from 'lucide-react';
import { Bookmark as BookmarkType, Highlight, Note } from '../types';
import * as store from '../services/store';

interface BookmarksViewProps {
  onSelectSection: (partId: string, sectionIndex: number, subIndex?: number) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({ onSelectSection }) => {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'highlights' | 'notes'>('bookmarks');
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [bms, hls, nts] = await Promise.all([
      store.getBookmarks(),
      store.getHighlights(),
      store.getNotes(),
    ]);
    setBookmarks(bms);
    setHighlights(hls);
    setNotes(nts);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteBookmark = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await store.removeBookmark(id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleDeleteHighlight = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await store.deleteHighlight(id);
    setHighlights((prev) => prev.filter((h) => h.id !== id));
  };

  const handleDeleteNote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await store.deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 pb-24 sm:pb-12">
      {/* Encabezado */}
      <div className="mb-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold app-text">Tu Cuaderno de Estudio</h2>
        <p className="mt-1 text-xs sm:text-sm app-text-muted">
          Revisa tus pasajes guardados, citas subrayadas y reflexiones personales.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2 border-b app-border pb-2">
        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeTab === 'bookmarks'
              ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
              : 'app-text-muted hover:app-surface-elevated hover:app-text'
          }`}
        >
          <Bookmark className="h-4 w-4" />
          <span>Marcadores ({bookmarks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('highlights')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeTab === 'highlights'
              ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
              : 'app-text-muted hover:app-surface-elevated hover:app-text'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span>Subrayados ({highlights.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeTab === 'notes'
              ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
              : 'app-text-muted hover:app-surface-elevated hover:app-text'
          }`}
        >
          <StickyNote className="h-4 w-4" />
          <span>Notas ({notes.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
        </div>
      ) : (
        <>
          {/* TAB 1: MARCADORES */}
          {activeTab === 'bookmarks' && (
            <div className="space-y-3">
              {bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  onClick={() => onSelectSection(bm.partId, bm.sectionIndex, bm.subIndex || 0)}
                  className="group flex items-start justify-between rounded-2xl border app-border app-surface p-4 transition-all hover:border-amber-500/40 hover:app-surface-elevated cursor-pointer shadow-sm"
                >
                  <div className="flex-1 pr-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                        {bm.partTitle}
                      </span>
                      {bm.subTitle && bm.subTitle !== bm.sectionTitle && (
                        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-300 bg-amber-500/15 rounded px-1.5 py-0.2">
                          Parte {(bm.subIndex ?? 0) + 1}
                        </span>
                      )}
                      <span className="app-text-dim">•</span>
                      <span className="text-xs app-text-muted">{Math.round(bm.scrollPercent)}% leído</span>
                    </div>
                    <h3 className="font-display text-base font-bold app-text group-hover:text-amber-600 dark:group-hover:text-amber-200 transition-colors">
                      {bm.subTitle && bm.subTitle !== bm.sectionTitle
                        ? `${bm.sectionTitle}: ${bm.subTitle}`
                        : bm.sectionTitle}
                    </h3>
                    <p className="mt-1 font-reader-serif text-xs app-text-muted line-clamp-2 italic">
                      &ldquo;{bm.excerpt}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => handleDeleteBookmark(bm.id, e)}
                      title="Eliminar marcador"
                      className="p-2 app-text-dim hover:text-rose-500 transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <ChevronRight className="h-4 w-4 app-text-dim group-hover:text-amber-500 transition-colors" />
                  </div>
                </div>
              ))}

              {bookmarks.length === 0 && (
                <div className="py-16 text-center app-text-muted">
                  <Bookmark className="mx-auto h-8 w-8 mb-2 opacity-40" />
                  <p className="text-sm">No tienes marcadores guardados aún.</p>
                  <p className="text-xs mt-1 app-text-dim">Usa el icono de marcapáginas mientras lees para guardar tu posición.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SUBRAYADOS */}
          {activeTab === 'highlights' && (
            <div className="space-y-3">
              {highlights.map((hl) => {
                const colorBadge = {
                  yellow: 'bg-amber-400/20 text-amber-700 dark:text-amber-300 border-amber-400/30',
                  green: 'bg-emerald-400/20 text-emerald-700 dark:text-emerald-300 border-emerald-400/30',
                  blue: 'bg-sky-400/20 text-sky-700 dark:text-sky-300 border-sky-400/30',
                  pink: 'bg-rose-400/20 text-rose-700 dark:text-rose-300 border-rose-400/30',
                }[hl.color];

                return (
                  <div
                    key={hl.id}
                    onClick={() => onSelectSection(hl.partId, hl.sectionIndex, hl.subIndex || 0)}
                    className="group flex items-start justify-between rounded-2xl border app-border app-surface p-4 transition-all hover:border-amber-500/40 hover:app-surface-elevated cursor-pointer shadow-sm"
                  >
                    <div className="flex-1 pr-3">
                      <span className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase mb-2 ${colorBadge}`}>
                        {hl.partId.toUpperCase()} • Resaltado
                      </span>
                      <blockquote className="font-reader-serif text-sm app-text italic leading-relaxed">
                        &ldquo;{hl.text}&rdquo;
                      </blockquote>
                      <span className="mt-2 block text-[11px] app-text-muted">
                        {new Date(hl.createdAt).toLocaleDateString('es-ES', { dateStyle: 'medium' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => handleDeleteHighlight(hl.id, e)}
                        title="Eliminar subrayado"
                        className="p-2 app-text-dim hover:text-rose-500 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <ChevronRight className="h-4 w-4 app-text-dim group-hover:text-amber-500 transition-colors" />
                    </div>
                  </div>
                );
              })}

              {highlights.length === 0 && (
                <div className="py-16 text-center app-text-muted">
                  <p className="text-sm">No tienes citas subrayadas.</p>
                  <p className="text-xs mt-1 app-text-dim">Selecciona cualquier texto en el lector para resaltarlo en 4 colores.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: NOTAS PERSONALES */}
          {activeTab === 'notes' && (
            <div className="space-y-3">
              {notes.map((nt) => (
                <div
                  key={nt.id}
                  onClick={() => onSelectSection(nt.partId, nt.sectionIndex, nt.subIndex || 0)}
                  className="group flex items-start justify-between rounded-2xl border app-border app-surface p-4 transition-all hover:border-amber-500/40 hover:app-surface-elevated cursor-pointer shadow-sm"
                >
                  <div className="flex-1 pr-3">
                    <h3 className="font-display text-base font-bold text-amber-600 dark:text-amber-400 mb-1">
                      {nt.title}
                    </h3>
                    {nt.snippet && (
                      <div className="mb-2 rounded-lg app-surface-elevated border app-border p-2 text-xs italic app-text-muted font-reader-serif">
                        &ldquo;{nt.snippet}&rdquo;
                      </div>
                    )}
                    <p className="text-xs sm:text-sm app-text font-reader-serif whitespace-pre-wrap leading-relaxed">
                      {nt.content}
                    </p>
                    <span className="mt-2 block text-[11px] app-text-muted">
                      Editado el {new Date(nt.updatedAt).toLocaleDateString('es-ES', { dateStyle: 'medium' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={(e) => handleDeleteNote(nt.id, e)}
                      title="Eliminar nota"
                      className="p-2 app-text-dim hover:text-rose-500 transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <ChevronRight className="h-4 w-4 app-text-dim group-hover:text-amber-500 transition-colors" />
                  </div>
                </div>
              ))}

              {notes.length === 0 && (
                <div className="py-16 text-center app-text-muted">
                  <StickyNote className="mx-auto h-8 w-8 mb-2 opacity-40" />
                  <p className="text-sm">Aún no has escrito notas personales.</p>
                  <p className="text-xs mt-1 app-text-dim">Selecciona texto en el lector o presiona la herramienta de nota para registrar tus reflexiones.</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
