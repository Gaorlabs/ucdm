import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Bookmark as BookmarkIcon,
  ChevronLeft,
  ChevronRight,
  List,
  Settings2,
  CheckCircle,
  Flame,
  Clock,
  BookOpen,
} from 'lucide-react';
import { marked } from 'marked';
import { HighlightToolbar } from './HighlightToolbar';
import { NoteModal } from './NoteModal';
import { ReaderSettingsDrawer } from './ReaderSettingsDrawer';
import { TocDrawer } from './TocDrawer';
import {
  Highlight,
  HighlightColor,
  LibroData,
  Note,
  Parte,
  Seccion,
  SubSeccion,
  UserSettings,
} from '../types';
import * as store from '../services/store';

interface ReaderProps {
  partId: string;
  sectionIndex: number;
  subIndex?: number;
  parte: Parte;
  seccion: Seccion;
  bookData: LibroData | null;
  settings: UserSettings;
  onUpdateSettings: (s: Partial<UserSettings>) => void;
  onNavigateSection: (partId: string, sectionIndex: number, subIndex?: number) => void;
  onClose: () => void;
  onStreakUpdated?: () => void;
}

export const Reader: React.FC<ReaderProps> = ({
  partId,
  sectionIndex,
  subIndex = 0,
  parte,
  seccion,
  bookData,
  settings,
  onUpdateSettings,
  onNavigateSection,
  onClose,
  onStreakUpdated,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Subsecciones del capítulo
  const subsecciones: SubSeccion[] = useMemo(() => {
    if (seccion.subsecciones && seccion.subsecciones.length > 0) {
      return seccion.subsecciones;
    }
    return [
      {
        subIndex: 0,
        subTitle: seccion.titulo,
        displayTitle: seccion.titulo,
        md: seccion.md,
        palabrasAprox: seccion.palabrasAprox || 0,
        minutosLectura: seccion.minutosLectura || 2,
      },
    ];
  }, [seccion]);

  const totalSubs = subsecciones.length;
  const currentSubIndex = Math.max(0, Math.min(totalSubs - 1, subIndex ?? 0));
  const currentSub = subsecciones[currentSubIndex] || subsecciones[0];

  // Estados de progreso y marcadores
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  // Estados de modales y drawers
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [selectedTextForNote, setSelectedTextForNote] = useState('');

  // Floating toolbar
  const [toolbarPosition, setToolbarPosition] = useState<{ top: number; left: number } | null>(null);
  const [selectedText, setSelectedText] = useState('');
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Lección completada
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [lessonNumber, setLessonNumber] = useState<number | null>(null);

  // Detección de gesto Swipe
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Cargar estado inicial de la subsección (marcadores, subrayados, posición de lectura previa)
  useEffect(() => {
    let isMounted = true;

    async function loadSectionData() {
      // Marcador
      const bm = await store.isBookmarked(partId, sectionIndex, currentSubIndex);
      if (isMounted) setIsBookmarked(bm);

      // Subrayados
      const hls = await store.getHighlights(partId, sectionIndex, currentSubIndex);
      if (isMounted) setHighlights(hls);

      // Notas
      const nts = await store.getNotes(partId, sectionIndex, currentSubIndex);
      if (isMounted) setNotes(nts);

      // Detectar número de lección si aplica
      const match = seccion.titulo.match(/Lección\s+(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        setLessonNumber(num);
        const dailyCfg = await store.getDailyLessonConfig();
        setLessonCompleted(dailyCfg.completedLessons.includes(num));
      } else {
        setLessonNumber(null);
        setLessonCompleted(false);
      }

      // Restaurar posición de lectura guardada para esta subparte
      const prog = await store.getSectionProgress(partId, sectionIndex, currentSubIndex);
      if (prog && prog.scrollPercent > 0 && scrollAreaRef.current) {
        setTimeout(() => {
          if (scrollAreaRef.current) {
            const scrollHeight = scrollAreaRef.current.scrollHeight - scrollAreaRef.current.clientHeight;
            if (scrollHeight > 0) {
              const targetTop = (scrollHeight * prog.scrollPercent) / 100;
              scrollAreaRef.current.scrollTo({ top: targetTop, behavior: 'smooth' });
            }
          }
        }, 120);
      } else if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    loadSectionData();

    return () => {
      isMounted = false;
    };
  }, [partId, sectionIndex, currentSubIndex, seccion]);

  // Manejo de scroll para barra de progreso y auto-guardado
  const handleScroll = useCallback(() => {
    if (!scrollAreaRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollAreaRef.current;
    const maxScroll = scrollHeight - clientHeight;
    const progress = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
    setScrollProgress(Math.min(100, Math.max(0, progress)));

    // Guardar posición en background si settings.autoSaveScroll está activo
    if (settings.autoSaveScroll) {
      store.saveSectionProgress(
        partId,
        sectionIndex,
        currentSubIndex,
        parte.titulo,
        seccion.titulo,
        currentSub.subTitle,
        progress,
        false,
        totalSubs
      );
    }
  }, [partId, sectionIndex, currentSubIndex, parte.titulo, seccion.titulo, currentSub.subTitle, totalSubs, settings.autoSaveScroll]);

  // Manejo de selección de texto para la barra flotante
  const handleSelectionChange = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      setToolbarPosition(null);
      setSelectedText('');
      return;
    }

    const text = selection.toString().trim();
    if (text.length > 3) {
      try {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectedText(text);
        setToolbarPosition({
          top: rect.top + window.scrollY,
          left: rect.left + rect.width / 2 - 120,
        });
      } catch {
        setToolbarPosition(null);
      }
    }
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [handleSelectionChange]);

  // Resaltar texto
  const handleHighlight = async (color: HighlightColor) => {
    if (!selectedText) return;
    const newHl = await store.saveHighlight({
      partId,
      sectionIndex,
      subIndex: currentSubIndex,
      color,
      text: selectedText,
    });
    setHighlights((prev) => [newHl, ...prev]);
    setToolbarPosition(null);
    window.getSelection()?.removeAllRanges();
  };

  // Copiar al portapapeles
  const handleCopy = async () => {
    if (!selectedText) return;
    try {
      const citeTitle = totalSubs > 1 ? `${seccion.titulo} • ${currentSub.subTitle}` : seccion.titulo;
      await navigator.clipboard.writeText(`"${selectedText}" — Un Curso de Milagros (${citeTitle})`);
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2000);
    } catch {
      // Fallback
    }
  };

  // Compartir nativo
  const handleShare = async () => {
    if (!selectedText) return;
    const citeTitle = totalSubs > 1 ? `${seccion.titulo} • ${currentSub.subTitle}` : seccion.titulo;
    const shareData = {
      title: 'Un Curso de Milagros',
      text: `"${selectedText}"\n\n— Un Curso de Milagros (${citeTitle})`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // Cancelado
      }
    } else {
      handleCopy();
    }
  };

  // Abrir modal de notas
  const handleOpenNoteForSelection = () => {
    setSelectedTextForNote(selectedText);
    setIsNoteModalOpen(true);
    setToolbarPosition(null);
    window.getSelection()?.removeAllRanges();
  };

  // Guardar nota
  const handleSaveNote = async (title: string, content: string, snippet?: string) => {
    const saved = await store.saveNote({
      partId,
      sectionIndex,
      subIndex: currentSubIndex,
      title,
      content,
      snippet,
    });
    setNotes((prev) => [saved, ...prev]);
  };

  // Toggle Marcador
  const handleToggleBookmark = async () => {
    if (isBookmarked) {
      const allBm = await store.getBookmarks();
      const current = allBm.find(
        (b) => b.partId === partId && b.sectionIndex === sectionIndex && (b.subIndex ?? 0) === currentSubIndex
      );
      if (current) {
        await store.removeBookmark(current.id);
        setIsBookmarked(false);
      }
    } else {
      const excerpt = (currentSub.md || '').replace(/[#*`_]/g, '').trim().substring(0, 140) + '...';
      await store.addBookmark({
        partId,
        sectionIndex,
        subIndex: currentSubIndex,
        partTitle: parte.titulo,
        sectionTitle: seccion.titulo,
        subTitle: currentSub.subTitle,
        scrollPercent: scrollProgress,
        excerpt,
      });
      setIsBookmarked(true);
    }
  };

  // Completar lección
  const handleCompleteLesson = async () => {
    if (lessonNumber === null) return;
    await store.markLessonCompleted(lessonNumber);
    setLessonCompleted(true);
    if (onStreakUpdated) onStreakUpdated();
  };

  // Gestos Swipe táctiles
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;

    // Solo si el deslizamiento es predominantemente horizontal y significativo
    if (Math.abs(diffX) > 85 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
      if (diffX < 0) {
        // Deslizar a la izquierda: Siguiente parte
        navigateToNext();
      } else {
        // Deslizar a la derecha: Parte anterior
        navigateToPrev();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  // Navegación fluida por subpartes y capítulos
  const navigateToPrev = () => {
    if (currentSubIndex > 0) {
      onNavigateSection(partId, sectionIndex, currentSubIndex - 1);
    } else if (sectionIndex > 0) {
      const prevSec = parte.secciones[sectionIndex - 1];
      const prevSubTotal = prevSec.subsecciones?.length || 1;
      onNavigateSection(partId, sectionIndex - 1, prevSubTotal - 1);
    } else if (bookData) {
      const currentPartIdx = bookData.partes.findIndex((p) => p.id === partId);
      if (currentPartIdx > 0) {
        const prevPart = bookData.partes[currentPartIdx - 1];
        const lastSecIdx = prevPart.secciones.length - 1;
        const lastSec = prevPart.secciones[lastSecIdx];
        const lastSubTotal = lastSec?.subsecciones?.length || 1;
        onNavigateSection(prevPart.id, lastSecIdx, lastSubTotal - 1);
      }
    }
  };

  const navigateToNext = () => {
    if (currentSubIndex < totalSubs - 1) {
      onNavigateSection(partId, sectionIndex, currentSubIndex + 1);
    } else if (sectionIndex < parte.secciones.length - 1) {
      onNavigateSection(partId, sectionIndex + 1, 0);
    } else if (bookData) {
      const currentPartIdx = bookData.partes.findIndex((p) => p.id === partId);
      if (currentPartIdx < bookData.partes.length - 1) {
        const nextPart = bookData.partes[currentPartIdx + 1];
        if (nextPart.secciones.length > 0) {
          onNavigateSection(nextPart.id, 0, 0);
        }
      }
    }
  };

  // Próxima y anterior información para botones al pie de página
  const prevInfo = useMemo(() => {
    if (currentSubIndex > 0) {
      return {
        label: `Parte ${currentSubIndex}`,
        title: subsecciones[currentSubIndex - 1].subTitle,
      };
    }
    if (sectionIndex > 0) {
      return {
        label: 'Capítulo anterior',
        title: parte.secciones[sectionIndex - 1].titulo,
      };
    }
    return null;
  }, [currentSubIndex, sectionIndex, subsecciones, parte]);

  const nextInfo = useMemo(() => {
    if (currentSubIndex < totalSubs - 1) {
      return {
        label: `Parte ${currentSubIndex + 2} de ${totalSubs}`,
        title: subsecciones[currentSubIndex + 1].subTitle,
      };
    }
    if (sectionIndex < parte.secciones.length - 1) {
      return {
        label: 'Siguiente capítulo',
        title: parte.secciones[sectionIndex + 1].titulo,
      };
    }
    return null;
  }, [currentSubIndex, totalSubs, sectionIndex, subsecciones, parte]);

  // Convertir markdown de la subparte a HTML limpio
  const htmlContent = useMemo(() => {
    try {
      return marked.parse(currentSub.md || '', { gfm: true, breaks: true }) as string;
    } catch {
      return `<p>${currentSub.md}</p>`;
    }
  }, [currentSub.md]);

  // Clases dinámicas de tipografía
  const fontClass = settings.readerFont === 'serif' ? 'font-reader-serif' : 'font-reader-sans';

  const fontSizeClass = {
    sm: 'text-base sm:text-lg leading-relaxed',
    base: 'text-lg sm:text-xl leading-relaxed',
    lg: 'text-xl sm:text-2xl leading-relaxed',
    xl: 'text-2xl sm:text-3xl leading-loose',
    '2xl': 'text-3xl sm:text-4xl leading-loose',
  }[settings.fontSize];

  const lineSpacingClass = {
    normal: 'leading-normal',
    relaxed: 'leading-relaxed',
    loose: 'leading-loose sm:leading-loose',
  }[settings.lineSpacing];

  const contentWidthClass = {
    narrow: 'max-w-xl',
    medium: 'max-w-2xl',
    wide: 'max-w-3xl',
  }[settings.contentWidth];

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-40 flex flex-col transition-colors duration-200 select-text app-bg app-text"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Barra de progreso de lectura ultra sutil en la parte superior */}
      <div className="absolute top-0 left-0 right-0 z-50 h-1 app-surface-elevated">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Header flotante minimalista del Lector */}
      <header
        className="sticky top-0 z-40 flex flex-col border-b app-border app-surface/90 backdrop-blur-md transition-colors"
      >
        <div className="flex items-center justify-between px-3 sm:px-6 py-2.5">
          {/* Izquierda: Volver y Título */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 pr-2">
            <button
              onClick={onClose}
              aria-label="Volver a la vista principal"
              className="flex h-9 w-9 items-center justify-center rounded-xl app-text-muted hover:app-surface-elevated hover:app-text active:scale-95 transition cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-xs font-semibold tracking-wider uppercase app-text-dim block truncate">
                  {parte.titulo}
                </span>
                {totalSubs > 1 && (
                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-md bg-amber-500/15 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    Parte {currentSubIndex + 1} de {totalSubs}
                  </span>
                )}
              </div>
              <h1 className="font-display text-xs sm:text-sm md:text-base font-bold app-text truncate">
                {seccion.titulo}
              </h1>
            </div>
          </div>

          {/* Derecha: Acciones de lectura */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Índice TOC */}
            <button
              onClick={() => setIsTocOpen(true)}
              title="Índice de contenidos"
              className="flex h-9 w-9 items-center justify-center rounded-xl app-text-muted hover:app-surface-elevated hover:app-text transition cursor-pointer"
            >
              <List className="h-4 w-4" />
            </button>

            {/* Marcador */}
            <button
              onClick={handleToggleBookmark}
              title={isBookmarked ? 'Quitar marcador' : 'Guardar marcador de esta parte'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
                isBookmarked ? 'text-amber-500 bg-amber-500/15' : 'app-text-muted hover:app-surface-elevated hover:app-text'
              }`}
            >
              <BookmarkIcon className={`h-4 w-4 ${isBookmarked ? 'fill-current text-amber-500' : ''}`} />
            </button>

            {/* Ajustes de tipografía */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              title="Ajustes de texto y tema"
              className="flex h-9 w-9 items-center justify-center rounded-xl app-text-muted hover:app-surface-elevated hover:app-text transition cursor-pointer"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Carrusel / Stepper interactivo de partes del capítulo (si el capítulo tiene 2 o más partes) */}
        {totalSubs > 1 && (
          <div className="flex items-center gap-1.5 px-3 sm:px-6 py-1.5 border-t app-border overflow-x-auto no-scrollbar app-surface-elevated/40">
            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              Partes:
            </span>
            {subsecciones.map((sub, idx) => {
              const isActive = idx === currentSubIndex;
              return (
                <button
                  key={idx}
                  onClick={() => onNavigateSection(partId, sectionIndex, idx)}
                  title={sub.subTitle}
                  className={`rounded-lg px-2.5 py-1 text-xs whitespace-nowrap transition-all cursor-pointer font-medium ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                      : 'app-surface app-text-muted hover:app-text hover:app-surface-elevated border app-border'
                  }`}
                >
                  Parte {idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Área de lectura con scroll fluido */}
      <div
        ref={scrollAreaRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 sm:py-12 scroll-smooth"
      >
        <div className={`mx-auto ${contentWidthClass}`}>
          {/* Encabezado de la subparte actual */}
          <div className="mb-8 sm:mb-12 text-center pb-6 border-b app-border">
            <span className="inline-block font-display text-xs sm:text-sm tracking-widest uppercase app-text-dim mb-2">
              {parte.titulo} • {seccion.titulo}
            </span>

            {totalSubs > 1 ? (
              <>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-300 mb-3">
                  <span>Parte {currentSubIndex + 1} de {totalSubs}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight app-text">
                  {currentSub.subTitle}
                </h2>
              </>
            ) : (
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight app-text">
                {seccion.titulo}
              </h2>
            )}

            <div className="mt-3 flex items-center justify-center gap-4 text-xs app-text-dim">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {currentSub.minutosLectura || 3} min de lectura ({currentSub.palabrasAprox} palabras)
              </span>
              <span>•</span>
              <span>{Math.round(scrollProgress)}% leído</span>
            </div>

            {/* Acción de Lección completada si aplica */}
            {lessonNumber !== null && (
              <div className="mt-6 flex justify-center">
                {lessonCompleted ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-4 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle className="h-4 w-4" />
                    <span>Lección #{lessonNumber} completada</span>
                  </div>
                ) : (
                  <button
                    onClick={handleCompleteLesson}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2 text-xs font-semibold text-slate-950 shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all cursor-pointer active:scale-95"
                  >
                    <Flame className="h-4 w-4" />
                    <span>Marcar lección #{lessonNumber} como completada hoy</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Subrayados guardados en esta parte */}
          {highlights.length > 0 && (
            <div className="mb-8 rounded-2xl border app-border app-surface-elevated p-4 text-xs shadow-xs">
              <span className="font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider block mb-2">
                Subrayados en esta parte ({highlights.length})
              </span>
              <div className="space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
                {highlights.map((h) => (
                  <div key={h.id} className="flex items-start gap-2 italic app-text-muted">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 mt-1.5 ${
                        h.color === 'yellow'
                          ? 'bg-amber-400'
                          : h.color === 'green'
                          ? 'bg-emerald-400'
                          : h.color === 'blue'
                          ? 'bg-sky-400'
                          : 'bg-rose-400'
                      }`}
                    />
                    <span className="line-clamp-1">&ldquo;{h.text}&rdquo;</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contenido en prosa Markdown dosificado por parte */}
          <article
            className={`reader-prose ${fontClass} ${fontSizeClass} ${lineSpacingClass} app-text`}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />

          {/* Navegación al pie de página entre partes y capítulos */}
          <div className="mt-16 pt-8 border-t app-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              onClick={navigateToPrev}
              disabled={currentSubIndex === 0 && sectionIndex === 0 && bookData?.partes[0].id === partId}
              className="flex items-center gap-2 w-full sm:w-auto justify-center rounded-xl border app-border app-surface px-4 py-3 text-xs sm:text-sm font-medium app-text hover:app-surface-elevated disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <div className="text-left">
                <span className="block text-[10px] app-text-dim uppercase font-semibold">Anterior</span>
                <span className="line-clamp-1">{prevInfo ? prevInfo.title : 'Anterior'}</span>
              </div>
            </button>

            <button
              onClick={navigateToNext}
              className="flex items-center gap-2 w-full sm:w-auto justify-center rounded-xl bg-amber-500 text-slate-950 px-5 py-3 text-xs sm:text-sm font-semibold hover:bg-amber-400 transition cursor-pointer shadow-md shadow-amber-500/20 active:scale-95"
            >
              <div className="text-right">
                <span className="block text-[10px] text-slate-900/70 uppercase font-semibold">Siguiente</span>
                <span className="line-clamp-1">{nextInfo ? nextInfo.title : 'Siguiente'}</span>
              </div>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Barra flotante de selección */}
      <HighlightToolbar
        position={toolbarPosition}
        selectedText={selectedText}
        onHighlight={handleHighlight}
        onCopy={handleCopy}
        onShare={handleShare}
        onAddNote={handleOpenNoteForSelection}
        onClose={() => setToolbarPosition(null)}
        copied={copiedNotification}
      />

      {/* Modal de notas personales */}
      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        onSave={handleSaveNote}
        initialSnippet={selectedTextForNote}
        sectionTitle={totalSubs > 1 ? `${seccion.titulo} • ${currentSub.subTitle}` : seccion.titulo}
      />

      {/* Drawer del Índice TOC con desglose jerárquico */}
      <TocDrawer
        isOpen={isTocOpen}
        onClose={() => setIsTocOpen(false)}
        bookData={bookData}
        currentPartId={partId}
        currentSectionIndex={sectionIndex}
        currentSubIndex={currentSubIndex}
        onSelectSection={onNavigateSection}
      />

      {/* Drawer de ajustes de tipografía */}
      <ReaderSettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />
    </div>
  );
};
