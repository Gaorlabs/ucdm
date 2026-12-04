import React from 'react';
import { Play, Sparkles, Flame, BookOpen, Compass } from 'lucide-react';
import { ContinueReadingItem, StreakData } from '../types';

interface HeroBannerProps {
  lastRead: ContinueReadingItem | null;
  todayLessonNumber: number;
  streak: StreakData;
  onContinueReading: () => void;
  onOpenDailyLesson: () => void;
  onExploreLibrary: () => void;
  onOpenPortal?: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  lastRead,
  todayLessonNumber,
  streak,
  onContinueReading,
  onOpenDailyLesson,
  onExploreLibrary,
  onOpenPortal,
}) => {
  return (
    <div className="relative overflow-hidden rounded-3xl mx-4 sm:mx-6 md:mx-8 my-4 border hero-banner-container shadow-2xl transition-all">
      {/* Fondo con degradado adaptativo */}
      <div className="absolute inset-0 hero-banner-bg transition-colors duration-300" />
      
      {/* Auroras celestiales con blur */}
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-amber-400/5 blur-2xl pointer-events-none" />

      {/* Sello de geometría sagrada en el fondo */}
      <div className="pointer-events-none absolute right-4 sm:right-12 top-1/2 -translate-y-1/2 opacity-15 hidden md:block">
        <svg width="340" height="340" viewBox="0 0 200 200" fill="none" stroke="#f59e0b" strokeWidth="1">
          <circle cx="100" cy="100" r="80" strokeDasharray="3 3" />
          <circle cx="100" cy="100" r="60" />
          <circle cx="100" cy="100" r="40" />
          <polygon points="100,20 169,140 31,140" opacity="0.6" />
          <polygon points="100,180 169,60 31,60" opacity="0.6" />
        </svg>
      </div>

      {/* Contenido Hero */}
      <div className="relative z-10 px-6 py-8 sm:px-10 sm:py-12 md:py-14 max-w-3xl">
        {/* Badges superiores */}
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Un Curso de Milagros</span>
          </div>

          {onOpenPortal && (
            <button
              onClick={onOpenPortal}
              title="Revivir portal cinematográfico de entrada"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/60 border border-amber-500/40 hover:border-amber-400 px-3 py-1 text-xs font-bold text-amber-300 hover:text-amber-200 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <Sparkles className="h-3 w-3 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Ver Portal</span>
            </button>
          )}

          {streak.currentStreak > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-300">
              <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-500 animate-bounce" />
              <span>Racha de {streak.currentStreak} {streak.currentStreak === 1 ? 'día' : 'días'}</span>
            </div>
          )}
        </div>

        {/* Título Principal y Cita Canónica */}
        <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight app-text leading-tight">
          La paz de Dios es mi único objetivo.
        </h1>

        <blockquote className="mt-3 sm:mt-4 text-xs sm:text-sm md:text-base hero-quote font-reader-serif italic border-l-2 pl-3 leading-relaxed">
          &ldquo;Nada real puede ser amenazado. Nada irreal existe. En esto reside la paz de Dios.&rdquo;
        </blockquote>

        {/* Información de estado de lectura actual */}
        <div className="mt-6 flex items-center gap-3 text-xs sm:text-sm app-text-muted">
          <BookOpen className="h-4 w-4 text-amber-500 shrink-0" />
          {lastRead ? (
            <span className="truncate">
              Continuando:{' '}
              <strong className="app-text font-bold">
                {lastRead.subTitle && lastRead.subTitle !== lastRead.sectionTitle
                  ? `${lastRead.sectionTitle} • Parte ${(lastRead.subIndex ?? 0) + 1}: ${lastRead.subTitle}`
                  : lastRead.sectionTitle}
              </strong>{' '}
              ({lastRead.partTitle})
            </span>
          ) : (
            <span>Listo para comenzar tu estudio diario</span>
          )}
        </div>

        {/* Botones de acción principales */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={onContinueReading}
            className="flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3.5 text-sm sm:text-base font-semibold text-slate-950 shadow-lg shadow-amber-500/25 transition-all duration-300 hover:from-amber-400 hover:to-amber-500 hover:shadow-xl hover:shadow-amber-500/35 active:scale-95 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{lastRead ? 'Continuar donde quedaste' : 'Comenzar Introducción'}</span>
          </button>

          <button
            onClick={onOpenDailyLesson}
            className="flex items-center justify-center gap-2 rounded-xl border app-border app-surface-elevated px-4 py-3.5 text-sm font-medium app-text transition-all duration-200 hover:border-amber-500/40 active:scale-95 cursor-pointer backdrop-blur-sm"
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Lección de hoy (#{todayLessonNumber})</span>
          </button>

          <button
            onClick={onExploreLibrary}
            className="hidden sm:flex items-center justify-center gap-2 rounded-xl border border-transparent px-4 py-3.5 text-sm font-medium app-text-muted hover:app-text hover:app-surface-elevated transition-all cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            <span>Explorar índice</span>
          </button>
        </div>
      </div>
    </div>
  );
};
