import React, { useState, useEffect } from 'react';
import {
  Bell,
  Calendar,
  Check,
  Coffee,
  Download,
  Flame,
  Globe,
  HardDrive,
  Info,
  Moon,
  RefreshCw,
  Sun,
  Smartphone,
  Sparkles,
  Play,
} from 'lucide-react';
import { DailyLessonConfig, NotificationPreference, ThemeMode, UserSettings } from '../types';
import * as store from '../services/store';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (s: Partial<UserSettings>) => void;
  onOpenInstallModal: () => void;
  onReplayIntro?: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onOpenInstallModal,
  onReplayIntro,
  isInstallable,
  isInstalled,
  isIOS,
}) => {
  const [dailyCfg, setDailyCfg] = useState<DailyLessonConfig | null>(null);
  const [notificationPref, setNotificationPref] = useState<NotificationPreference | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  const [isUpdatingReminder, setIsUpdatingReminder] = useState(false);
  const [startDateInput, setStartDateInput] = useState('');
  const [cacheStatus, setCacheStatus] = useState<string>('Listo y disponible sin conexión');

  useEffect(() => {
    async function load() {
      const cfg = await store.getDailyLessonConfig();
      setDailyCfg(cfg);
      setStartDateInput(cfg.startDate);

      const notif = await store.getNotificationSettings();
      setNotificationPref(notif);
    }
    load();
  }, []);

  const handleStartDateChange = async (newDate: string) => {
    setStartDateInput(newDate);
    if (newDate) {
      const updated = await store.setDailyLessonStartDate(newDate);
      setDailyCfg(updated);
    }
  };

  const handleToggleReminder = async (enabled: boolean) => {
    setIsUpdatingReminder(true);
    setNotificationMsg(null);

    const updated: NotificationPreference = {
      ...(notificationPref || { dailyReminderEnabled: false, reminderTime: '08:00', hasPushPermission: false }),
      dailyReminderEnabled: enabled,
    };

    if (enabled) {
      // Registrar y solicitar permisos con el service worker preparado
      const res = await store.registerPushNotificationSubscription();
      setNotificationMsg(res.message);
      if (res.success) {
        updated.hasPushPermission = true;
      }
    } else {
      setNotificationMsg('Recordatorios desactivados.');
    }

    await store.saveNotificationSettings(updated);
    setNotificationPref(updated);
    setIsUpdatingReminder(false);
  };

  const handleTimeChange = async (time: string) => {
    if (!notificationPref) return;
    const updated = { ...notificationPref, reminderTime: time };
    await store.saveNotificationSettings(updated);
    setNotificationPref(updated);
  };

  const handleClearCache = async () => {
    setCacheStatus('Limpiando y revalidando...');
    if ('caches' in window) {
      const keys = await caches.keys();
      for (const k of keys) {
        await caches.delete(k);
      }
    }
    setCacheStatus('Caché renovado. Los datos se precacharán al abrir las secciones.');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-6 pb-28 sm:pb-14">
      {/* Encabezado */}
      <div className="mb-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold app-text">Ajustes y Preferencias</h2>
        <p className="mt-1 text-xs sm:text-sm app-text-muted">
          Personaliza tu experiencia de estudio, tema visual y recordatorios de Un Curso de Milagros.
        </p>
      </div>

      <div className="space-y-6">
        {/* SECCIÓN 1: TEMA Y APARIENCIA */}
        <div className="rounded-2xl border app-border app-surface p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sun className="h-5 w-5 text-amber-500" />
            <h3 className="font-display text-base font-semibold app-text">Tema de la Aplicación</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: 'dark', label: 'Oscuro', desc: 'Cósmico / Noche', icon: <Moon className="h-4 w-4" /> },
              { id: 'light', label: 'Claro', desc: 'Limpio / Día', icon: <Sun className="h-4 w-4" /> },
              { id: 'sepia', label: 'Sepia', desc: 'Papiro cálido', icon: <Coffee className="h-4 w-4" /> },
              { id: 'system', label: 'Sistema', desc: 'Automático', icon: <Globe className="h-4 w-4" /> },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => onUpdateSettings({ theme: t.id as ThemeMode })}
                className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                  settings.theme === t.id
                    ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold shadow-sm ring-2 ring-amber-500/30'
                    : 'border app-border app-surface-elevated app-text-muted hover:app-surface hover:app-text'
                }`}
              >
                {t.icon}
                <span className="text-xs mt-1.5 font-semibold">{t.label}</span>
                <span className="text-[10px] app-text-dim mt-0.5">{t.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* SECCIÓN 2: PLAN DE ESTUDIO Y LECCIÓN DEL DÍA */}
        <div className="rounded-2xl border app-border app-surface p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-amber-500" />
            <h3 className="font-display text-base font-semibold app-text">
              Planificación de Lecciones (1 a 365)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium app-text mb-1.5">
                Fecha de inicio de tu año de estudio
              </label>
              <input
                type="date"
                value={startDateInput}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full rounded-xl border app-border app-input px-3.5 py-2.5 text-xs app-text focus:border-amber-400 focus:outline-none transition"
              />
              <p className="mt-1.5 text-[11px] app-text-dim">
                Determina automáticamente qué lección te corresponde realizar hoy.
              </p>
            </div>

            <div className="rounded-xl border app-border app-surface-elevated p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs">
                <span className="app-text-muted">Lección activa hoy:</span>
                <span className="font-bold text-amber-600 dark:text-amber-400 text-sm">#{dailyCfg?.currentDayLesson || 1}</span>
              </div>
              <div className="flex items-center justify-between text-xs mt-2">
                <span className="app-text-muted">Racha actual:</span>
                <span className="inline-flex items-center gap-1 font-bold text-orange-500">
                  <Flame className="h-3.5 w-3.5 fill-current" />
                  {dailyCfg?.streakCount || 0} {dailyCfg?.streakCount === 1 ? 'día' : 'días'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs mt-2">
                <span className="app-text-muted">Mejor racha:</span>
                <span className="app-text font-semibold">{dailyCfg?.bestStreak || 0} días</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECCIÓN 3: RECORDATORIO DIARIO Y NOTIFICACIONES PUSH (FASE 2) */}
        <div className="rounded-2xl border app-border app-surface p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-amber-500" />
              <div>
                <h3 className="font-display text-base font-semibold app-text">
                  Recordatorio Diario de la Lección
                </h3>
                <span className="inline-block rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-300 px-2 py-0.5 text-[10px] font-semibold uppercase mt-0.5">
                  Web Push & Service Worker
                </span>
              </div>
            </div>

            {/* Toggle switch */}
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={notificationPref?.dailyReminderEnabled ?? false}
                onChange={(e) => handleToggleReminder(e.target.checked)}
                disabled={isUpdatingReminder}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-400/40 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>

          <p className="text-xs app-text-muted leading-relaxed mb-4">
            Recibe una notificación push diaria a la hora que elijas para recordarte practicar la idea del día
            y mantener la paz de tu mente.
          </p>

          {notificationPref?.dailyReminderEnabled && (
            <div className="rounded-xl border app-border app-surface-elevated p-3.5 flex items-center justify-between">
              <span className="text-xs app-text font-medium">Hora del recordatorio:</span>
              <input
                type="time"
                value={notificationPref.reminderTime || '08:00'}
                onChange={(e) => handleTimeChange(e.target.value)}
                className="rounded-lg border app-border app-input px-3 py-1.5 text-xs text-amber-600 dark:text-amber-400 font-bold focus:border-amber-400 focus:outline-none"
              />
            </div>
          )}

          {notificationMsg && (
            <p className="mt-3 text-xs font-semibold text-emerald-500 animate-in fade-in">
              {notificationMsg}
            </p>
          )}
        </div>

        {/* SECCIÓN 4: INSTALACIÓN PWA Y OFFLINE */}
        <div className="rounded-2xl border app-border app-surface p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-amber-500" />
              <h3 className="font-display text-base font-semibold app-text">
                Instalación como App Nativa (PWA)
              </h3>
            </div>
            {isInstalled ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-semibold">
                <Check className="h-3.5 w-3.5" /> Instalada
              </span>
            ) : (
              <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">Lista para instalar</span>
            )}
          </div>

          <p className="text-xs app-text-muted leading-relaxed mb-4">
            Instala Un Curso de Milagros en tu pantalla de inicio en Android, iPhone, iPad, Windows o Mac.
            Funciona completamente sin conexión a internet y se abre en su propia ventana sin barras del navegador.
          </p>

          <button
            onClick={onOpenInstallModal}
            className="flex items-center justify-center gap-2 w-full sm:w-auto rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all cursor-pointer active:scale-95"
          >
            <Download className="h-4 w-4" />
            <span>{isInstalled ? 'Ver detalles de instalación' : 'Instalar en este dispositivo'}</span>
          </button>

          <div className="mt-4 pt-3 border-t app-border flex items-center justify-between text-xs app-text-muted">
            <span className="flex items-center gap-1.5">
              <HardDrive className="h-3.5 w-3.5 app-text-dim" />
              Estado offline: {cacheStatus}
            </span>
            <button
              onClick={handleClearCache}
              title="Renovar caché"
              className="text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer font-medium"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Sincronizar</span>
            </button>
          </div>
        </div>

        {/* SECCIÓN 5: EXPERIENCIA CINEMATOGRÁFICA DE ENTRADA */}
        <div className="rounded-2xl border app-border app-surface p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h3 className="font-display text-base font-semibold app-text">
                Portal de Inicio Cinematográfico
              </h3>
            </div>
            <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300 uppercase">
              Estilo Hero
            </span>
          </div>

          <p className="text-xs app-text-muted leading-relaxed mb-4">
            Revive la animación monumental de apertura inspirada en plataformas como Disney+, Netflix y Marvel,
            con haz anamórfico, geometría sagrada y acorde armónico en 432 Hz.
          </p>

          <button
            onClick={() => onReplayIntro && onReplayIntro()}
            className="flex items-center justify-center gap-2 w-full sm:w-auto rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all cursor-pointer active:scale-95"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Ver Portal de Bienvenida</span>
          </button>
        </div>

        {/* SECCIÓN 6: INFORMACIÓN Y ARQUITECTURA */}
        <div className="rounded-2xl border app-border app-surface p-5 text-xs app-text-muted space-y-2 shadow-sm">
          <div className="flex items-center gap-2 app-text font-semibold mb-1">
            <Info className="h-4 w-4 text-amber-500" />
            <span>Acerca de esta edición digital</span>
          </div>
          <p>
            Esta aplicación está diseñada para la lectura, meditación y práctica diaria de los principios de
            Un Curso de Milagros. Toda la información se almacena localmente en tu dispositivo.
          </p>
          <p className="text-[11px] app-text-dim pt-2 border-t app-border">
            Arquitectura desacoplada: El módulo store se encuentra preparado para autenticación y sincronización
            en la nube multi-dispositivo en Fase 2 (Supabase / PostgreSQL Realtime).
          </p>
        </div>
      </div>
    </div>
  );
};
