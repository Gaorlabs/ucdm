/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { BookmarksView } from './components/BookmarksView';
import { Header } from './components/Header';
import { HomeDiscovery } from './components/HomeDiscovery';
import { LibraryView } from './components/LibraryView';
import { Navigation, NavTab } from './components/Navigation';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallModal } from './components/PWAInstallModal';
import { Reader } from './components/Reader';
import { SearchView } from './components/SearchView';
import { SettingsView } from './components/SettingsView';
import { CinematicPortal } from './components/CinematicPortal';
import { usePWAInstall } from './hooks/usePWAInstall';
import * as bookService from './services/bookService';
import * as store from './services/store';
import {
  Bookmark,
  ContinueReadingItem,
  DailyLessonConfig,
  LibroData,
  SectionReadingState,
  StreakData,
  UserSettings,
} from './types';

export default function App() {
  // PWA install hook
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  // Portal cinematográfico de entrada (estilo Netflix / Disney+ / Marvel)
  const [showIntroPortal, setShowIntroPortal] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('ucdm_intro_seen') !== 'true';
    } catch {
      return true;
    }
  });

  const handleCompleteIntro = () => {
    try {
      sessionStorage.setItem('ucdm_intro_seen', 'true');
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
    setShowIntroPortal(false);
  };

  // Estados de datos del libro
  const [bookData, setBookData] = useState<LibroData | null>(null);
  const [isLoadingBook, setIsLoadingBook] = useState(true);
  const [errorLoadingBook, setErrorLoadingBook] = useState<string | null>(null);

  // Navegación
  const [currentTab, setCurrentTab] = useState<NavTab>('home');

  // Estado del Lector
  const [activeReadingTarget, setActiveReadingTarget] = useState<{
    partId: string;
    sectionIndex: number;
    subIndex: number;
  } | null>(null);

  // Estados de usuario
  const [lastRead, setLastRead] = useState<ContinueReadingItem | null>(null);
  const [readingProgress, setReadingProgress] = useState<Record<string, SectionReadingState>>({});
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [dailyCfg, setDailyCfg] = useState<DailyLessonConfig | null>(null);
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: '',
    completedToday: false,
  });

  // Ajustes de usuario y tema
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'dark',
    fontSize: 'lg',
    lineSpacing: 'relaxed',
    contentWidth: 'medium',
    readerFont: 'serif',
    autoSaveScroll: true,
    reducedMotion: false,
  });

  // 1. Aplicar Tema de forma reactiva y completa
  const applyTheme = useCallback((theme: UserSettings['theme']) => {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-light', 'theme-sepia', 'dark', 'light');

    let resolved: 'dark' | 'light' | 'sepia' = 'dark';
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      resolved = prefersDark ? 'dark' : 'light';
    } else {
      resolved = theme;
    }

    root.classList.add(`theme-${resolved}`);
    if (resolved === 'dark') {
      root.classList.add('dark');
    } else if (resolved === 'light') {
      root.classList.add('light');
    }

    // Actualizar meta theme-color para navegadores móviles
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      if (resolved === 'light') {
        metaThemeColor.setAttribute('content', '#ffffff');
      } else if (resolved === 'sepia') {
        metaThemeColor.setAttribute('content', '#f4ecd8');
      } else {
        metaThemeColor.setAttribute('content', '#020617');
      }
    }
  }, []);

  useEffect(() => {
    async function initSettings() {
      const storedSettings = await store.getSettings();
      setSettings(storedSettings);
      applyTheme(storedSettings.theme);
    }
    initSettings();

    // Listener para cuando el sistema operativo cambia entre modo claro y oscuro
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = () => {
      store.getSettings().then((s) => {
        if (s.theme === 'system') {
          applyTheme('system');
        }
      });
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, [applyTheme]);

  const handleUpdateSettings = async (partial: Partial<UserSettings>) => {
    const updated = await store.saveSettings(partial);
    setSettings(updated);
    if (partial.theme !== undefined) {
      applyTheme(partial.theme);
    }
  };

  // 2. Cargar Libro y Estados de usuario (asíncrono)
  const refreshUserData = useCallback(async () => {
    const [last, prog, bms, dCfg, strk] = await Promise.all([
      store.getContinueReading(),
      store.getProgress(),
      store.getBookmarks(),
      store.getDailyLessonConfig(),
      store.getStreakData(),
    ]);

    setLastRead(last ? { ...last, partName: last.partTitle } : null);
    setReadingProgress(prog);
    setBookmarks(bms);
    setDailyCfg(dCfg);
    setStreak(strk);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function initApp() {
      try {
        setIsLoadingBook(true);
        const data = await bookService.loadBook();
        if (isMounted) {
          setBookData(data);
          await refreshUserData();
        }
      } catch (err) {
        console.error('[App] Error al inicializar libro:', err);
        if (isMounted) {
          setErrorLoadingBook('No se pudo cargar el archivo del libro. Verifica tu conexión.');
        }
      } finally {
        if (isMounted) setIsLoadingBook(false);
      }
    }

    initApp();

    return () => {
      isMounted = false;
    };
  }, [refreshUserData]);

  // Manejo de historial del navegador para botón Atrás del móvil
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (activeReadingTarget) {
        setActiveReadingTarget(null);
        refreshUserData();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeReadingTarget, refreshUserData]);

  // Abrir sección en el Lector con soporte para subparte
  const handleOpenSection = (partId: string, sectionIndex: number, subIndex: number = 0) => {
    window.history.pushState({ reader: true, partId, sectionIndex, subIndex }, '');
    setActiveReadingTarget({ partId, sectionIndex, subIndex });
  };

  // Abrir lección del día
  const handleOpenDailyLesson = async () => {
    const lessonNum = dailyCfg?.currentDayLesson || 1;
    const lessonInfo = await bookService.getLessonByNumber(lessonNum);
    if (lessonInfo) {
      handleOpenSection(lessonInfo.parte.id, lessonInfo.sectionIndex, 0);
    } else {
      handleOpenSection('ejercicios', 0, 0);
    }
  };

  // Cerrar el lector
  const handleCloseReader = () => {
    setActiveReadingTarget(null);
    refreshUserData();
  };

  // Cambiar sección dentro del Lector
  const handleNavigateSectionInReader = (partId: string, sectionIndex: number, subIndex: number = 0) => {
    setActiveReadingTarget({ partId, sectionIndex, subIndex });
  };

  // Sección y Parte activa si está en modo lector
  const activePart = activeReadingTarget && bookData
    ? bookData.partes.find((p) => p.id === activeReadingTarget.partId)
    : null;
  const activeSection = activePart && activeReadingTarget
    ? activePart.secciones[activeReadingTarget.sectionIndex]
    : null;

  return (
    <div className="min-h-screen app-bg app-text flex flex-col md:flex-row antialiased selection:bg-amber-500/30 selection:text-amber-200 transition-colors duration-200">
      {/* 1. NAVEGACIÓN (Barra lateral en escritorio / Barra inferior en móvil) */}
      <Navigation
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (activeReadingTarget) {
            setActiveReadingTarget(null);
          }
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        streak={streak}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* 2. ÁREA DE CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Cabecera superior */}
        <Header
          onOpenSearch={() => setCurrentTab('search')}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
          isInstalled={isInstalled}
          streak={streak}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
        />

        {/* Contenido según pestaña activa */}
        <main className="flex-1">
          {isLoadingBook ? (
            <div className="flex h-96 flex-col items-center justify-center p-6 text-center">
              <div className="h-10 w-10 animate-spin rounded-full border-3 border-amber-400 border-t-transparent mb-4" />
              <p className="font-display text-base font-semibold text-slate-200">
                Cargando Un Curso de Milagros...
              </p>
              <p className="text-xs text-slate-400 mt-1">Preparando índice y biblioteca sin conexión</p>
            </div>
          ) : errorLoadingBook ? (
            <div className="mx-auto max-w-md p-8 text-center my-12 rounded-2xl border border-rose-500/20 bg-rose-500/5">
              <p className="text-rose-400 font-medium text-sm">{errorLoadingBook}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950"
              >
                Reintentar
              </button>
            </div>
          ) : (
            <>
              {currentTab === 'home' && (
                <HomeDiscovery
                  bookData={bookData}
                  lastRead={lastRead}
                  dailyCfg={dailyCfg}
                  streak={streak}
                  readingProgress={readingProgress}
                  bookmarks={bookmarks}
                  onOpenSection={handleOpenSection}
                  onOpenDailyLesson={handleOpenDailyLesson}
                  onNavigateToTab={(tab) => setCurrentTab(tab as NavTab)}
                  onOpenPortal={() => setShowIntroPortal(true)}
                  isInstalled={isInstalled}
                  onOpenInstallModal={() => setIsInstallModalOpen(true)}
                />
              )}

              {currentTab === 'library' && (
                <LibraryView
                  bookData={bookData}
                  readingProgress={readingProgress}
                  onSelectSection={handleOpenSection}
                />
              )}

              {currentTab === 'search' && (
                <SearchView onSelectSection={handleOpenSection} />
              )}

              {currentTab === 'bookmarks' && (
                <BookmarksView onSelectSection={handleOpenSection} />
              )}

              {currentTab === 'settings' && (
                <SettingsView
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onOpenInstallModal={() => setIsInstallModalOpen(true)}
                  onReplayIntro={() => setShowIntroPortal(true)}
                  isInstallable={isInstallable}
                  isInstalled={isInstalled}
                  isIOS={isIOS}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* 3. LECTOR MODAL INMERSIVO A PANTALLA COMPLETA */}
      {activeReadingTarget && activePart && activeSection && (
        <Reader
          partId={activeReadingTarget.partId}
          sectionIndex={activeReadingTarget.sectionIndex}
          subIndex={activeReadingTarget.subIndex}
          parte={activePart}
          seccion={activeSection}
          bookData={bookData}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onNavigateSection={handleNavigateSectionInReader}
          onClose={handleCloseReader}
          onStreakUpdated={refreshUserData}
        />
      )}

      {/* 4. MODAL DE INSTALACIÓN PWA */}
      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstall={install}
      />

      {/* 5. INDICADOR DE ESTADO OFFLINE */}
      <OfflineIndicator />

      {/* 6. PORTAL CINEMATOGRÁFICO DE ENTRADA (Estilo Netflix / Disney+ / Marvel) */}
      {showIntroPortal && (
        <CinematicPortal onComplete={handleCompleteIntro} />
      )}
    </div>
  );
}
