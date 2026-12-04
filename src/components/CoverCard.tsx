import React from 'react';
import { Bookmark, Clock, CheckCircle2, ChevronRight } from 'lucide-react';

interface CoverCardProps {
  partId: string;
  partTitle: string;
  sectionIndex: number;
  subIndex?: number;
  subTitle?: string;
  subTotal?: number;
  sectionTitle: string;
  readPercent?: number;
  readTimeMinutes?: number;
  isCompleted?: boolean;
  isBookmarked?: boolean;
  lessonNumber?: number;
  onClick: () => void;
  variant?: 'portrait' | 'landscape' | 'compact';
}

export const CoverCard: React.FC<CoverCardProps> = ({
  partId,
  partTitle,
  sectionIndex,
  subIndex = 0,
  subTitle,
  subTotal,
  sectionTitle,
  readPercent = 0,
  readTimeMinutes = 3,
  isCompleted = false,
  isBookmarked = false,
  lessonNumber,
  onClick,
  variant = 'portrait',
}) => {
  // Paletas de color CSS por parte del libro para las portadas de los tomos
  const getThemeStyles = () => {
    switch (partId) {
      case 'ejercicios':
        return {
          gradient: 'from-emerald-950 via-teal-950 to-slate-950',
          accent: 'text-emerald-400',
          accentBg: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
          border: 'border-emerald-500/30 hover:border-emerald-400/60',
          goldRing: 'border-emerald-400/30',
          badge: 'Libro de Ejercicios',
          tag: 'LECCIÓN',
        };
      case 'manual':
        return {
          gradient: 'from-amber-950 via-stone-900 to-slate-950',
          accent: 'text-amber-400',
          accentBg: 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30',
          border: 'border-amber-500/30 hover:border-amber-400/60',
          goldRing: 'border-amber-400/30',
          badge: 'Manual para el Maestro',
          tag: 'MANUAL',
        };
      case 'texto':
      default:
        return {
          gradient: 'from-indigo-950 via-slate-900 to-slate-950',
          accent: 'text-amber-300',
          accentBg: 'bg-amber-500/20 text-amber-600 dark:text-amber-200 border-amber-500/30',
          border: 'border-indigo-500/30 hover:border-amber-400/60',
          goldRing: 'border-amber-400/30',
          badge: 'Texto',
          tag: 'CAPÍTULO',
        };
    }
  };

  const theme = getThemeStyles();

  if (variant === 'landscape') {
    return (
      <button
        onClick={onClick}
        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border app-border app-surface p-4 text-left shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] w-72 sm:w-80 h-44 shrink-0 cursor-pointer"
      >
        {/* Glow sutil */}
        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-amber-500/10 blur-2xl group-hover:bg-amber-500/15 transition-all duration-500" />

        <div className="relative z-10 flex items-start justify-between">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${theme.accentBg}`}>
              {theme.tag} {lessonNumber !== undefined ? lessonNumber : sectionIndex + 1}
            </span>
            {subTotal && subTotal > 1 ? (
              <span className="inline-flex items-center rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                Parte {subIndex + 1} de {subTotal}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-1.5">
            {isBookmarked && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-500">
                <Bookmark className="h-3.5 w-3.5 fill-current" />
              </span>
            )}
            {isCompleted && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>

        <div className="relative z-10 my-auto">
          <h3 className="line-clamp-2 font-display text-base font-bold app-text group-hover:text-amber-600 dark:group-hover:text-amber-200 transition-colors">
            {subTitle && subTitle !== sectionTitle ? subTitle : sectionTitle}
          </h3>
          <p className="mt-0.5 text-[11px] app-text-muted truncate">
            {subTitle && subTitle !== sectionTitle ? `${sectionTitle} • ${partTitle}` : partTitle}
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-2 border-t app-border">
          <div className="flex items-center gap-1.5 text-[11px] app-text-muted">
            <Clock className="h-3 w-3" />
            <span>{readTimeMinutes} min de lectura</span>
          </div>
          <span className="flex items-center text-xs font-semibold text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform">
            Leer <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Barra de progreso si ya empezó a leer */}
        {readPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 app-surface-elevated">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-500"
              style={{ width: `${readPercent}%` }}
            />
          </div>
        )}
      </button>
    );
  }

  // Portrait default (Portadas estilo volumen físico encuadernado de lujo)
  return (
    <button
      onClick={onClick}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border ${theme.border} bg-gradient-to-b ${theme.gradient} p-4 text-left shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-amber-500/20 active:scale-[0.98] w-48 sm:w-56 h-72 sm:h-80 shrink-0 cursor-pointer`}
    >
      {/* Patrón geométrico sutil tipo libro sagrado */}
      <div className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]" />
      
      {/* Ornamento de libro en esquina */}
      <div className="absolute -left-6 -top-6 h-16 w-16 rounded-full border border-amber-400/25 group-hover:scale-125 transition-transform duration-500" />
      <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full border border-amber-400/15 group-hover:scale-125 transition-transform duration-500" />

      {/* Header de tarjeta */}
      <div className="relative z-10 flex items-center justify-between">
        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${theme.accentBg}`}>
          {theme.tag} {lessonNumber !== undefined ? lessonNumber : sectionIndex + 1}
        </span>
        {isBookmarked && (
          <span className="text-amber-400">
            <Bookmark className="h-4 w-4 fill-current" />
          </span>
        )}
      </div>

      {/* Título central estilo portada elegante */}
      <div className="relative z-10 my-auto text-center px-2">
        <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/15 text-amber-300 group-hover:border-amber-300 group-hover:scale-110 transition-all shadow-sm">
          <span className="font-display text-xs font-bold">
            {lessonNumber !== undefined ? lessonNumber : sectionIndex + 1}
          </span>
        </div>
        <h3 className="line-clamp-3 font-display text-sm sm:text-base font-bold text-white group-hover:text-amber-200 transition-colors">
          {sectionTitle}
        </h3>
        <p className="mt-2 text-[11px] text-amber-200/80 tracking-wide uppercase">{partTitle}</p>
      </div>

      {/* Footer de tarjeta */}
      <div className="relative z-10">
        <div className="flex items-center justify-between text-[11px] text-slate-300 mb-2">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {readTimeMinutes} min
          </span>
          {readPercent > 0 ? (
            <span className="font-semibold text-amber-300">{Math.round(readPercent)}%</span>
          ) : (
            <span className="text-slate-300 group-hover:text-amber-200 flex items-center">
              Comenzar <ChevronRight className="h-3 w-3" />
            </span>
          )}
        </div>

        {/* Barra de progreso */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/80 border border-slate-700/50">
          <div
            className={`h-full ${isCompleted ? 'bg-emerald-400' : 'bg-gradient-to-r from-amber-500 to-amber-300'} transition-all duration-300`}
            style={{ width: `${readPercent || (isCompleted ? 100 : 0)}%` }}
          />
        </div>
      </div>
    </button>
  );
};
