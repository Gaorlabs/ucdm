import React, { useState } from 'react';
import { X, Save, StickyNote } from 'lucide-react';
import { Note } from '../types';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, content: string, snippet?: string) => Promise<void>;
  initialSnippet?: string;
  existingNote?: Note | null;
  sectionTitle: string;
}

export const NoteModal: React.FC<NoteModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSnippet = '',
  existingNote = null,
  sectionTitle,
}) => {
  const [title, setTitle] = useState(existingNote?.title || 'Mi Reflexión');
  const [content, setContent] = useState(existingNote?.content || '');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setIsSaving(true);
    try {
      await onSave(title.trim(), content.trim(), initialSnippet || existingNote?.snippet);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border app-border app-surface shadow-2xl transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between border-b app-border px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-500">
              <StickyNote className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold app-text">
                {existingNote ? 'Editar Nota' : 'Nueva Reflexión'}
              </h3>
              <p className="text-xs app-text-muted line-clamp-1">{sectionTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg app-text-muted hover:app-surface-elevated hover:app-text transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Fragmento referenciado si existe */}
          {(initialSnippet || existingNote?.snippet) && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 italic font-reader-serif">
              &ldquo;{initialSnippet || existingNote?.snippet}&rdquo;
            </div>
          )}

          <div>
            <label className="block text-xs font-medium app-text mb-1.5">Título</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Reflexión sobre el perdón"
              className="w-full rounded-xl border app-border app-input px-3.5 py-2.5 text-sm app-text placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400 transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium app-text mb-1.5">Contenido de tu reflexión</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escribe tus pensamientos, aplicaciones prácticas del ejercicio o percepciones..."
              rows={5}
              className="w-full rounded-xl border app-border app-input p-3.5 text-sm app-text placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400 transition resize-none font-reader-serif leading-relaxed"
              required
            />
          </div>

          {/* Footer botones */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t app-border">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-xs font-medium app-text-muted hover:app-surface-elevated hover:app-text transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:from-amber-400 hover:to-amber-500 transition-all cursor-pointer shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isSaving ? 'Guardando...' : 'Guardar Nota'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
