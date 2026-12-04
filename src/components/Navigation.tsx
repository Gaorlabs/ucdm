import React from 'react';
import { Home, BookOpen, Search, Bookmark, Settings, Download, Flame } from 'lucide-react';
import { StreakData } from '../types';

export type NavTab = 'home' | 'library' | 'search' | 'bookmarks' | 'settings';

interface NavigationProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  streak: StreakData;
  isInstallable: boolean;
  isInstalled: boolean;
  onOpenInstallModal: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onTabChange,
  streak,
  isInstallable,
  isInstalled,
  onOpenInstallModal,
}) => {
  const tabs = [
    { id: 'home' as NavTab, label: 'Inicio', icon: <Home className="h-5 w-5" /> },
    { id: 'library' as NavTab, label: 'Biblioteca', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'search' as NavTab, label: 'Buscar', icon: <Search className="h-5 w-5" /> },
    { id: 'bookmarks' as NavTab, label: 'Marcadores', icon: <Bookmark className="h-5 w-5" /> },
    { id: 'settings' as NavTab, label: 'Ajustes', icon: <Settings className="h-5 w-5" /> },
  ];

  const handleTabClick = (tabId: NavTab) => {
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(8);
      } catch {
        // Ignorar si el dispositivo bloquea la vibración
      }
    }
    onTabChange(tabId);
  };

  return (
    <>
      {/* 1. BARRA LATERAL PARA ESCRITORIO Y TABLET GRANDE (md+) */}
      <aside className="hidden md:flex flex-col justify-between w-64 lg:w-72 shrink-0 border-r app-border app-surface p-5 min-h-screen sticky top-0 transition-colors">
        <div>
          {/* Logo y título de la PWA */}
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-lg shadow-amber-500/20">
              <div className="flex h-full w-full items-center justify-center rounded-[14px] app-bg">
                <span className="font-display text-sm font-bold text-amber-500 dark:text-amber-300">UCDM</span>
              </div>
            </div>
            <div>
              <h1 className="font-display text-sm font-bold app-text tracking-wide leading-tight">
                Un Curso de Milagros
              </h1>
              <span className="text-[10px] text-amber-500 font-semibold tracking-wider uppercase">
                Edición de Estudio
              </span>
            </div>
          </div>

          {/* Racha activa en barra lateral */}
          {streak.currentStreak > 0 && (
            <div className="mb-6 rounded-2xl border border-orange-500/25 bg-orange-500/10 p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-orange-500 fill-orange-500 animate-pulse" />
                <span className="text-xs font-semibold text-orange-700 dark:text-orange-200">Racha de lectura</span>
              </div>
              <span className="text-xs font-bold text-orange-600 dark:text-orange-300">{streak.currentStreak} días</span>
            </div>
          )}

          {/* Links de Navegación Vertical */}
          <nav className="space-y-1.5" aria-label="Menú principal de navegación">
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold'
                      : 'app-text-muted hover:app-surface-elevated hover:app-text'
                  }`}
                >
                  <span className={isActive ? 'text-slate-950' : 'app-text-muted'}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer barra lateral: Botón PWA install */}
        <div className="pt-4 border-t app-border">
          {!isInstalled && (
            <button
              onClick={onOpenInstallModal}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-bold text-amber-600 dark:text-amber-300 hover:bg-amber-500/20 transition-all cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Instalar Aplicación</span>
            </button>
          )}

          <p className="mt-3 text-center text-[10px] app-text-dim tracking-wider">
            &ldquo;Nada real puede ser amenazado&rdquo;
          </p>
        </div>
      </aside>

      {/* 2. BARRA INFERIOR FIJA PARA MÓVIL (sm/md-) */}
      <nav
        aria-label="Navegación inferior móvil"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t app-border app-surface backdrop-blur-lg pb-safe transition-colors"
      >
        <div className="flex items-center justify-around px-2 py-1.5">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
                  isActive ? 'text-amber-500 scale-105 font-bold' : 'app-text-muted hover:app-text'
                }`}
              >
                <div className="relative">
                  {tab.icon}
                  {tab.id === 'home' && streak.currentStreak > 0 && (
                    <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-orange-500" />
                  )}
                </div>
                <span className={`text-[10px] mt-1 tracking-tight ${isActive ? 'font-bold text-amber-600 dark:text-amber-400' : ''}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
