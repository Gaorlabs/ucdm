import React from 'react';
import { Bookmark as BookmarkIcon, Clock, Sparkles, ChevronRight, Download, Smartphone } from 'lucide-react';
import { HeroBanner } from './HeroBanner';
import { HorizontalCarousel } from './HorizontalCarousel';
import { CoverCard } from './CoverCard';
import {
  Bookmark,
  ContinueReadingItem,
  DailyLessonConfig,
  LibroData,
  SectionReadingState,
  StreakData,
} from '../types';

interface HomeDiscoveryProps {
  bookData: LibroData | null;
  lastRead: ContinueReadingItem | null;
  dailyCfg: DailyLessonConfig | null;
  streak: StreakData;
  readingProgress: Record<string, SectionReadingState>;
  bookmarks: Bookmark[];
  onOpenSection: (partId: string, sectionIndex: number, subIndex?: number) => void;
  onOpenDailyLesson: () => void;
  onNavigateToTab: (tab: 'library' | 'search' | 'bookmarks' | 'settings') => void;
  onOpenPortal?: () => void;
  isInstalled?: boolean;
  onOpenInstallModal?: () => void;
}

export const HomeDiscovery: React.FC<HomeDiscoveryProps> = ({
  bookData,
  lastRead,
  dailyCfg,
  streak,
  readingProgress,
  bookmarks,
  onOpenSection,
  onOpenDailyLesson,
  onNavigateToTab,
  onOpenPortal,
  isInstalled = false,
  onOpenInstallModal,
}) => {
  if (!bookData) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="h-64 sm:h-80 w-full rounded-3xl app-surface" />
        <div className="space-y-3">
          <div className="h-6 w-48 rounded-lg app-surface-elevated" />
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 w-52 shrink-0 rounded-2xl app-surface border app-border" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Partes canónicas
  const textoPart = bookData.partes.find((p) => p.id === 'texto');
  const ejerciciosPart = bookData.partes.find((p) => p.id === 'ejercicios');
  const manualPart = bookData.partes.find((p) => p.id === 'manual');

  // Últimas secciones con progreso (> 0%) para el carrusel "Continuar leyendo"
  const inProgressSections = Object.values(readingProgress)
    .filter((item) => item.scrollPercent > 0 && !item.completed)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 8);

  const todayLessonNum = dailyCfg?.currentDayLesson || 1;

  return (
    <div className="pb-24 sm:pb-16 overflow-hidden">
      {/* 1. HERO BANNER PRINCIPAL A PANTALLA ANCHA */}
      <HeroBanner
        lastRead={lastRead}
        todayLessonNumber={todayLessonNum}
        streak={streak}
        onContinueReading={() => {
          if (lastRead) {
            onOpenSection(lastRead.partId, lastRead.sectionIndex, lastRead.subIndex || 0);
          } else {
            // Comenzar en Texto sección 0 (Introducción)
            onOpenSection('texto', 0, 0);
          }
        }}
        onOpenDailyLesson={onOpenDailyLesson}
        onExploreLibrary={() => onNavigateToTab('library')}
        onOpenPortal={onOpenPortal}
      />

      {/* Banner de instalación en móvil (accesible y directo) */}
      {!isInstalled && onOpenInstallModal && (
        <div className="mx-4 sm:mx-6 md:mx-8 mb-6 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl overflow-hidden border border-amber-500/50 shadow-md">
              <img src="/pwa-192x192.png" alt="UCDM Icon" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 dark:text-amber-400">App Nativa PWA</span>
              </div>
              <h4 className="font-display text-xs sm:text-sm font-bold app-text truncate">
                Instala Un Curso de Milagros
              </h4>
              <p className="text-[11px] app-text-muted truncate">
                Icono limpio en tu pantalla, ventana propia y lectura 100% offline
              </p>
            </div>
          </div>
          <button
            onClick={onOpenInstallModal}
            className="shrink-0 flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-amber-500/25 hover:bg-amber-400 active:scale-95 transition-all cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Instalar</span>
          </button>
        </div>
      )}

      {/* 2. CARRUSEL: CONTINUAR LEYENDO (si el usuario tiene lecturas en progreso) */}
      {inProgressSections.length > 0 && (
        <HorizontalCarousel
          title="Continuar Leyendo"
          subtitle="Tus lecturas en curso guardadas automáticamente"
          badge={`${inProgressSections.length} activas`}
        >
          {inProgressSections.map((item) => (
            <CoverCard
              key={`${item.partId}_${item.sectionIndex}_${item.subIndex ?? 0}`}
              partId={item.partId}
              partTitle={item.partTitle}
              sectionIndex={item.sectionIndex}
              subIndex={item.subIndex || 0}
              subTitle={item.subTitle}
              subTotal={item.subTotal}
              sectionTitle={item.sectionTitle}
              readPercent={item.scrollPercent}
              isCompleted={item.completed}
              onClick={() => onOpenSection(item.partId, item.sectionIndex, item.subIndex || 0)}
              variant="landscape"
            />
          ))}
        </HorizontalCarousel>
      )}

      {/* 3. CARRUSEL: LECCIÓN DE HOY (Libro de ejercicios) */}
      {ejerciciosPart && (
        <HorizontalCarousel
          title="Lección de Hoy"
          subtitle={`Plan anual: Lección #${todayLessonNum} de 365`}
          badge={`Día ${todayLessonNum}`}
          onViewAll={() => onNavigateToTab('library')}
        >
          {/* Tarjeta destacada de la lección del día */}
          <div className="flex gap-4">
            <button
              onClick={onOpenDailyLesson}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-950 via-slate-900 to-amber-900/60 p-5 text-left shadow-xl hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/20 active:scale-[0.98] transition-all duration-300 w-72 sm:w-80 h-72 sm:h-80 shrink-0 cursor-pointer"
            >
              <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-amber-400/20 blur-2xl" />
              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-400/40 px-3 py-1 text-xs font-bold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  LECCIÓN ACTIVA
                </span>
                <span className="font-display text-xl font-bold text-amber-400">
                  #{todayLessonNum}
                </span>
              </div>

              <div className="relative z-10 my-auto text-center px-2">
                <h3 className="font-display text-lg sm:text-xl font-bold text-white group-hover:text-amber-200 transition-colors line-clamp-3">
                  {ejerciciosPart.secciones[Math.min(todayLessonNum - 1, ejerciciosPart.secciones.length - 1)]?.titulo || `Lección ${todayLessonNum}`}
                </h3>
                <p className="mt-2 text-xs text-amber-200/90 font-reader-serif italic line-clamp-2">
                  &ldquo;{(ejerciciosPart.secciones[Math.min(todayLessonNum - 1, ejerciciosPart.secciones.length - 1)]?.md || '').replace(/[#*`_]/g, '').trim()}&rdquo;
                </p>
              </div>

              <div className="relative z-10 pt-3 border-t border-amber-500/20 flex items-center justify-between">
                <span className="text-xs text-amber-300/80">Práctica recomendada</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 group-hover:translate-x-1 transition-transform">
                  Abrir lección <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </button>

            {/* Otras lecciones del libro de ejercicios */}
            {ejerciciosPart.secciones.slice(0, 10).map((sec, idx) => (
              <CoverCard
                key={`ejercicios_${idx}`}
                partId="ejercicios"
                partTitle={ejerciciosPart.titulo}
                sectionIndex={idx}
                sectionTitle={sec.titulo}
                readPercent={readingProgress[`ejercicios_${idx}`]?.scrollPercent || 0}
                isCompleted={readingProgress[`ejercicios_${idx}`]?.completed}
                readTimeMinutes={sec.minutosLectura || 3}
                onClick={() => onOpenSection('ejercicios', idx)}
              />
            ))}
          </div>
        </HorizontalCarousel>
      )}

      {/* 4. CARRUSEL: TEXTO */}
      {textoPart && (
        <HorizontalCarousel
          title="Texto"
          subtitle="La base teórica del sistema de pensamiento del Curso"
          badge={`${textoPart.secciones.length} secciones`}
          onViewAll={() => onNavigateToTab('library')}
        >
          {textoPart.secciones.map((sec, idx) => (
            <CoverCard
              key={`texto_${idx}`}
              partId="texto"
              partTitle={textoPart.titulo}
              sectionIndex={idx}
              sectionTitle={sec.titulo}
              readPercent={readingProgress[`texto_${idx}`]?.scrollPercent || 0}
              isCompleted={readingProgress[`texto_${idx}`]?.completed}
              readTimeMinutes={sec.minutosLectura || 5}
              onClick={() => onOpenSection('texto', idx)}
            />
          ))}
        </HorizontalCarousel>
      )}

      {/* 5. CARRUSEL: LIBRO DE EJERCICIOS COMPLETO */}
      {ejerciciosPart && (
        <HorizontalCarousel
          title="Libro de Ejercicios"
          subtitle="Entrenamiento mental para adquirir una percepción verdadera"
          badge={`${ejerciciosPart.secciones.length} lecciones`}
          onViewAll={() => onNavigateToTab('library')}
        >
          {ejerciciosPart.secciones.map((sec, idx) => (
            <CoverCard
              key={`ejercicios_all_${idx}`}
              partId="ejercicios"
              partTitle={ejerciciosPart.titulo}
              sectionIndex={idx}
              sectionTitle={sec.titulo}
              readPercent={readingProgress[`ejercicios_${idx}`]?.scrollPercent || 0}
              isCompleted={readingProgress[`ejercicios_${idx}`]?.completed}
              readTimeMinutes={sec.minutosLectura || 3}
              onClick={() => onOpenSection('ejercicios', idx)}
            />
          ))}
        </HorizontalCarousel>
      )}

      {/* 6. CARRUSEL: MANUAL PARA EL MAESTRO */}
      {manualPart && manualPart.secciones.length > 0 && (
        <HorizontalCarousel
          title="Manual para el Maestro"
          subtitle="Respuestas y directrices para los obradores de milagros"
          badge={`${manualPart.secciones.length} temas`}
          onViewAll={() => onNavigateToTab('library')}
        >
          {manualPart.secciones.map((sec, idx) => (
            <CoverCard
              key={`manual_${idx}`}
              partId="manual"
              partTitle={manualPart.titulo}
              sectionIndex={idx}
              sectionTitle={sec.titulo}
              readPercent={readingProgress[`manual_${idx}`]?.scrollPercent || 0}
              isCompleted={readingProgress[`manual_${idx}`]?.completed}
              readTimeMinutes={sec.minutosLectura || 4}
              onClick={() => onOpenSection('manual', idx)}
            />
          ))}
        </HorizontalCarousel>
      )}

      {/* 7. CARRUSEL: MIS MARCADORES (si el usuario tiene páginas marcadas) */}
      {bookmarks.length > 0 && (
        <HorizontalCarousel
          title="Mis Marcadores"
          subtitle="Tus puntos de lectura guardados para acceso directo"
          badge={`${bookmarks.length}`}
          onViewAll={() => onNavigateToTab('bookmarks')}
        >
          {bookmarks.map((bm) => (
            <button
              key={bm.id}
              onClick={() => onOpenSection(bm.partId, bm.sectionIndex, bm.subIndex || 0)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border app-border app-surface p-4 text-left shadow-md hover:border-amber-400 hover:shadow-xl active:scale-[0.98] transition-all duration-200 w-64 sm:w-72 h-44 shrink-0 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-amber-500 uppercase tracking-wider">
                  {bm.partTitle}
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-500">
                  <BookmarkIcon className="h-3.5 w-3.5 fill-current" />
                </span>
              </div>

              <div>
                <h3 className="font-display text-sm font-bold app-text group-hover:text-amber-500 line-clamp-2">
                  {bm.subTitle && bm.subTitle !== bm.sectionTitle
                    ? `${bm.sectionTitle} • ${bm.subTitle}`
                    : bm.sectionTitle}
                </h3>
                <p className="mt-1 font-reader-serif text-xs app-text-muted line-clamp-2 italic">
                  &ldquo;{bm.excerpt}&rdquo;
                </p>
              </div>

              <div className="pt-2 border-t app-border flex items-center justify-between text-[11px] app-text-muted">
                <span>{Math.round(bm.scrollPercent)}% leído</span>
                <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center">
                  Reanudar <ChevronRight className="h-3 w-3" />
                </span>
              </div>
            </button>
          ))}
        </HorizontalCarousel>
      )}
    </div>
  );
};
