import React from 'react';
import { Copy, Share2, StickyNote, X, Check } from 'lucide-react';
import { HighlightColor } from '../types';

interface HighlightToolbarProps {
  position: { top: number; left: number } | null;
  selectedText: string;
  onHighlight: (color: HighlightColor) => void;
  onCopy: () => void;
  onShare: () => void;
  onAddNote: () => void;
  onClose: () => void;
  copied: boolean;
}

export const HighlightToolbar: React.FC<HighlightToolbarProps> = ({
  position,
  selectedText,
  onHighlight,
  onCopy,
  onShare,
  onAddNote,
  onClose,
  copied,
}) => {
  if (!position || !selectedText) return null;

  return (
    <div
      style={{
        top: `${Math.max(12, position.top - 58)}px`,
        left: `${Math.max(12, Math.min(window.innerWidth - 300, position.left))}px`,
      }}
      className="fixed z-50 flex items-center gap-1.5 rounded-2xl border app-border app-surface p-1.5 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 transition-colors"
    >
      {/* Colores de resaltado */}
      <div className="flex items-center gap-1 px-1 border-r app-border">
        <button
          onClick={() => onHighlight('yellow')}
          title="Resaltar amarillo"
          className="h-6 w-6 rounded-full bg-amber-400 hover:scale-110 active:scale-95 transition-transform border border-amber-300 shadow-sm cursor-pointer"
        />
        <button
          onClick={() => onHighlight('green')}
          title="Resaltar verde"
          className="h-6 w-6 rounded-full bg-emerald-400 hover:scale-110 active:scale-95 transition-transform border border-emerald-300 shadow-sm cursor-pointer"
        />
        <button
          onClick={() => onHighlight('blue')}
          title="Resaltar azul"
          className="h-6 w-6 rounded-full bg-sky-400 hover:scale-110 active:scale-95 transition-transform border border-sky-300 shadow-sm cursor-pointer"
        />
        <button
          onClick={() => onHighlight('pink')}
          title="Resaltar rosa"
          className="h-6 w-6 rounded-full bg-rose-400 hover:scale-110 active:scale-95 transition-transform border border-rose-300 shadow-sm cursor-pointer"
        />
      </div>

      {/* Botón Copiar */}
      <button
        onClick={onCopy}
        title="Copiar texto"
        className="flex h-8 w-8 items-center justify-center rounded-xl app-text-muted hover:app-surface-elevated hover:app-text transition-colors cursor-pointer"
      >
        {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
      </button>

      {/* Botón Compartir */}
      <button
        onClick={onShare}
        title="Compartir pasaje"
        className="flex h-8 w-8 items-center justify-center rounded-xl app-text-muted hover:app-surface-elevated hover:app-text transition-colors cursor-pointer"
      >
        <Share2 className="h-4 w-4" />
      </button>

      {/* Botón Agregar Nota */}
      <button
        onClick={onAddNote}
        title="Agregar reflexión o nota"
        className="flex h-8 w-8 items-center justify-center rounded-xl text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
      >
        <StickyNote className="h-4 w-4" />
      </button>

      {/* Botón Cerrar */}
      <button
        onClick={onClose}
        title="Cerrar barra"
        className="flex h-7 w-7 items-center justify-center rounded-xl app-text-dim hover:app-text transition-colors cursor-pointer ml-0.5"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
