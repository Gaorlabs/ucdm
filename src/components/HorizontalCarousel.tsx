import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalCarouselProps {
  title: string;
  subtitle?: string;
  badge?: string;
  onViewAll?: () => void;
  children: React.ReactNode;
}

export const HorizontalCarousel: React.FC<HorizontalCarouselProps> = ({
  title,
  subtitle,
  badge,
  onViewAll,
  children,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative my-7 sm:my-9">
      {/* Encabezado del Carrusel */}
      <div className="mb-3.5 flex items-end justify-between px-4 sm:px-6 md:px-8">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold tracking-tight app-text">
              {title}
            </h2>
            {badge && (
              <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="mt-0.5 text-xs sm:text-sm app-text-muted">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          {onViewAll && (
            <button
              onClick={onViewAll}
              className="text-xs sm:text-sm font-medium text-amber-600 dark:text-amber-400 hover:underline transition-colors cursor-pointer mr-2"
            >
              Ver todo
            </button>
          )}

          {/* Botones de navegación en desktop */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => scroll('left')}
              aria-label="Desplazar a la izquierda"
              className="flex h-8 w-8 items-center justify-center rounded-full border app-border app-surface-elevated app-text-muted hover:border-amber-500/50 hover:app-surface hover:app-text transition-all cursor-pointer active:scale-95 shadow-xs"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              aria-label="Desplazar a la derecha"
              className="flex h-8 w-8 items-center justify-center rounded-full border app-border app-surface-elevated app-text-muted hover:border-amber-500/50 hover:app-surface hover:app-text transition-all cursor-pointer active:scale-95 shadow-xs"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Contenedor del Carrusel con scroll táctil nativo */}
      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-3.5 sm:gap-4 overflow-x-auto px-4 sm:px-6 md:px-8 pb-3 pt-1 scroll-smooth"
        tabIndex={0}
        role="region"
        aria-label={`Carrusel de ${title}`}
      >
        {children}
      </div>
    </section>
  );
};
