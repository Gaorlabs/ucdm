import React from 'react';
import { Download, Flame, Moon, Search, Sun, Coffee } from 'lucide-react';
import { StreakData, ThemeMode, UserSettings } from '../types';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenInstallModal: () => void;
  isInstalled: boolean;
  streak: StreakData;
  settings: UserSettings;
  onUpdateSettings: (s: Partial<UserSettings>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenInstallModal,
  isInstalled,
  streak,
  settings,
  onUpdateSettings,
}) => {
  const cycleTheme = () => {
    const sequence: ThemeMode[] = ['dark', 'light', 'sepia'];
    const currentIdx = sequence.indexOf(settings.theme);
    const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % sequence.length;
    onUpdateSettings({ theme: sequence[nextIdx] });
  };

  const getThemeIcon = () => {
    switch (settings.theme) {
      case 'light':
        return <Sun className="h-4 w-4 text-amber-500" />;
      case 'sepia':
        return <Coffee className="h-4 w-4 text-amber-700" />;
      case 'dark':
      default:
        return <Moon className="h-4 w-4 text-amber-400" />;
    }
  };

  const getThemeLabel = () => {
    switch (settings.theme) {
      case 'light':
        return 'Modo Claro (Día)';
      case 'sepia':
        return 'Modo Sepia (Cálido)';
      case 'dark':
      default:
        return 'Modo Oscuro (Noche)';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b app-border app-surface/90 px-4 sm:px-6 md:px-8 py-3.5 backdrop-blur-md transition-colors">
      {/* Mobile Title / Logo */}
      <div className="flex items-center gap-2.5 md:hidden">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5">
          <div className="flex h-full w-full items-center justify-center rounded-[10px] app-bg">
            <span className="font-display text-[10px] font-bold text-amber-500 dark:text-amber-300">UCDM</span>
          </div>
        </div>
        <span className="font-display text-sm font-bold app-text tracking-wide">
          Un Curso de Milagros
        </span>
      </div>

      {/* Desktop Search Bar shortcut */}
      <div className="hidden md:flex items-center flex-1 max-w-md">
        <button
          onClick={onOpenSearch}
          className="flex w-full items-center gap-2.5 rounded-xl border app-border app-surface-elevated px-3.5 py-2 text-xs app-text-muted hover:app-text transition-all cursor-pointer shadow-xs"
        >
          <Search className="h-3.5 w-3.5 text-amber-500" />
          <span>Buscar en el texto, lecciones o manual...</span>
          <kbd className="ml-auto rounded-md app-surface px-1.5 py-0.5 text-[10px] app-text-dim border app-border-subtle">
            Buscar
          </kbd>
        </button>
      </div>

      {/* Acciones derechas */}
      <div className="flex items-center gap-2">
        {/* Streak en móvil */}
        {streak.currentStreak > 0 && (
          <div className="flex md:hidden items-center gap-1 rounded-full bg-orange-500/15 border border-orange-500/30 px-2.5 py-1 text-xs font-semibold text-orange-500 dark:text-orange-300">
            <Flame className="h-3.5 w-3.5 fill-current text-orange-500" />
            <span>{streak.currentStreak}d</span>
          </div>
        )}

        {/* Botón de búsqueda en móvil */}
        <button
          onClick={onOpenSearch}
          title="Buscar"
          className="md:hidden flex h-9 w-9 items-center justify-center rounded-xl border app-border app-surface-elevated app-text-muted hover:app-text transition cursor-pointer"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Selector rápido de tema con feedback de tooltip */}
        <button
          onClick={cycleTheme}
          title={`Cambiar tema: actualmente en ${getThemeLabel()}`}
          aria-label={`Cambiar tema: actualmente en ${getThemeLabel()}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl border app-border app-surface-elevated app-text-muted hover:app-text hover:border-amber-500/40 transition cursor-pointer"
        >
          {getThemeIcon()}
        </button>

        {/* Botón instalar PWA (visible en móvil y escritorio) */}
        {!isInstalled && (
          <button
            onClick={onOpenInstallModal}
            title="Instalar Un Curso de Milagros como app nativa"
            className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-amber-600 dark:text-amber-300 hover:bg-amber-500/25 transition-all cursor-pointer active:scale-95 shadow-xs shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-amber-500 animate-bounce" />
            <span className="text-xs">Instalar</span>
          </button>
        )}
      </div>
    </header>
  );
};
