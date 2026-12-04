import React from 'react';
import { X, Type, Sun, Moon, Coffee, Check } from 'lucide-react';
import { ContentWidth, FontSize, LineSpacing, ReaderFont, ThemeMode, UserSettings } from '../types';

interface ReaderSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
}

export const ReaderSettingsDrawer: React.FC<ReaderSettingsDrawerProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const fontSizes: { label: string; value: FontSize }[] = [
    { label: 'A-', value: 'sm' },
    { label: 'A', value: 'base' },
    { label: 'A+', value: 'lg' },
    { label: 'A++', value: 'xl' },
    { label: 'MAX', value: '2xl' },
  ];

  const lineSpacings: { label: string; value: LineSpacing }[] = [
    { label: 'Compacto', value: 'normal' },
    { label: 'Relajado', value: 'relaxed' },
    { label: 'Espacioso', value: 'loose' },
  ];

  const widths: { label: string; value: ContentWidth }[] = [
    { label: 'Estrecho', value: 'narrow' },
    { label: 'Medio', value: 'medium' },
    { label: 'Amplio', value: 'wide' },
  ];

  const themes: { label: string; value: ThemeMode; icon: React.ReactNode; bg: string }[] = [
    { label: 'Oscuro', value: 'dark', icon: <Moon className="h-4 w-4" />, bg: 'bg-slate-900 border-slate-700 text-slate-100' },
    { label: 'Claro', value: 'light', icon: <Sun className="h-4 w-4 text-amber-500" />, bg: 'bg-white border-slate-300 text-slate-900' },
    { label: 'Sepia', value: 'sepia', icon: <Coffee className="h-4 w-4 text-amber-800" />, bg: 'bg-[#f4ecd8] border-[#dfcdb0] text-[#3d2f1f]' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative h-full w-full max-w-sm border-l app-border app-surface p-6 shadow-2xl overflow-y-auto transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between border-b app-border pb-4">
          <div className="flex items-center gap-2">
            <Type className="h-4 w-4 text-amber-500" />
            <h3 className="font-display text-base font-semibold app-text">Ajustes de Lectura</h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg app-text-muted hover:app-surface-elevated hover:app-text transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Selector de Tema de lectura */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider app-text-muted mb-2.5">
              Tema de Pantalla
            </label>
            <div className="grid grid-cols-3 gap-2">
              {themes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => onUpdateSettings({ theme: t.value })}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 transition-all cursor-pointer ${t.bg} ${
                    settings.theme === t.value ? 'ring-2 ring-amber-500 border-amber-500 font-bold shadow-md' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {t.icon}
                  <span className="text-xs font-semibold">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tamaño de Letra */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider app-text-muted">
                Tamaño de Letra
              </label>
              <span className="text-xs text-amber-600 dark:text-amber-400 font-bold">{settings.fontSize.toUpperCase()}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 rounded-xl app-surface-elevated p-1.5 border app-border">
              {fontSizes.map((f) => (
                <button
                  key={f.value}
                  onClick={() => onUpdateSettings({ fontSize: f.value })}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                    settings.fontSize === f.value
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'app-text-muted hover:app-text hover:app-surface'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tipografía */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider app-text-muted mb-2.5">
              Tipografía
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateSettings({ readerFont: 'serif' })}
                className={`flex items-center justify-between rounded-xl border p-3 font-reader-serif text-sm transition-all cursor-pointer ${
                  settings.readerFont === 'serif'
                    ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold'
                    : 'border app-border app-surface-elevated app-text-muted hover:app-surface'
                }`}
              >
                <span>Serif (Lora)</span>
                {settings.readerFont === 'serif' && <Check className="h-4 w-4 text-amber-500" />}
              </button>
              <button
                onClick={() => onUpdateSettings({ readerFont: 'sans' })}
                className={`flex items-center justify-between rounded-xl border p-3 font-reader-sans text-sm transition-all cursor-pointer ${
                  settings.readerFont === 'sans'
                    ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold'
                    : 'border app-border app-surface-elevated app-text-muted hover:app-surface'
                }`}
              >
                <span>Sans (Moderna)</span>
                {settings.readerFont === 'sans' && <Check className="h-4 w-4 text-amber-500" />}
              </button>
            </div>
          </div>

          {/* Interlineado */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider app-text-muted mb-2.5">
              Interlineado
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl app-surface-elevated p-1.5 border app-border">
              {lineSpacings.map((l) => (
                <button
                  key={l.value}
                  onClick={() => onUpdateSettings({ lineSpacing: l.value })}
                  className={`rounded-lg py-2 text-xs font-medium transition-all cursor-pointer ${
                    settings.lineSpacing === l.value
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'app-text-muted hover:app-text hover:app-surface'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ancho de Columna */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider app-text-muted mb-2.5">
              Ancho de Página
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl app-surface-elevated p-1.5 border app-border">
              {widths.map((w) => (
                <button
                  key={w.value}
                  onClick={() => onUpdateSettings({ contentWidth: w.value })}
                  className={`rounded-lg py-2 text-xs font-medium transition-all cursor-pointer ${
                    settings.contentWidth === w.value
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'app-text-muted hover:app-text hover:app-surface'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
