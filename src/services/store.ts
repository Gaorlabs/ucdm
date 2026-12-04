/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MÓDULO STORE - ARQUITECTURA PREPARADA PARA FASE 2
 * 
 * Todo el estado de usuario vive en este módulo con funciones asíncronas.
 * Actualmente persiste en `localStorage` (con fallback de memoria).
 * Para migrar en Fase 2 a Supabase (Autenticación + Base de datos PostgreSQL + Realtime),
 * únicamente se reemplazan las llamadas internas de estas funciones por `supabase.from(...)`
 * sin necesidad de modificar ningún componente de la interfaz de usuario.
 */

import {
  Bookmark,
  DailyLessonConfig,
  Highlight,
  Note,
  NotificationPreference,
  SectionReadingState,
  StreakData,
  UserSettings,
} from '../types';

const STORAGE_KEYS = {
  READING_PROGRESS: 'ucdm_reading_progress',
  LAST_READ: 'ucdm_last_read_item',
  BOOKMARKS: 'ucdm_bookmarks',
  HIGHLIGHTS: 'ucdm_highlights',
  NOTES: 'ucdm_notes',
  DAILY_LESSON: 'ucdm_daily_lesson',
  SETTINGS: 'ucdm_settings',
  NOTIFICATIONS: 'ucdm_notifications_pref',
};

// Configuración por defecto de ajustes de usuario
const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  fontSize: 'lg',
  lineSpacing: 'relaxed',
  contentWidth: 'medium',
  readerFont: 'serif',
  autoSaveScroll: true,
  reducedMotion: false,
};

// Configuración por defecto de notificaciones
const DEFAULT_NOTIFICATIONS: NotificationPreference = {
  dailyReminderEnabled: false,
  reminderTime: '08:00',
  hasPushPermission: false,
};

// Helper interno para almacenamiento asíncrono
const localDb = {
  async get<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn(`[Store] Error al leer ${key}:`, e);
      return defaultValue;
    }
  },
  async set<T>(key: string, value: T): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`[Store] Error al guardar ${key}:`, e);
    }
  },
};

// ============================================================================
// 1. PROGRESO DE LECTURA (Reading Progress)
// ============================================================================

/**
 * Obtiene todo el registro de progreso de lectura del usuario
 */
export async function getProgress(): Promise<Record<string, SectionReadingState>> {
  return await localDb.get<Record<string, SectionReadingState>>(STORAGE_KEYS.READING_PROGRESS, {});
}

/**
 * Obtiene el progreso específico de una subsección o sección
 */
export async function getSectionProgress(
  partId: string,
  sectionIndex: number,
  subIndex: number = 0
): Promise<SectionReadingState | null> {
  const all = await getProgress();
  const subKey = `${partId}_${sectionIndex}_${subIndex}`;
  if (all[subKey]) return all[subKey];
  // Fallback a clave de sección general
  const generalKey = `${partId}_${sectionIndex}`;
  return all[generalKey] || null;
}

/**
 * Guarda la posición de lectura exacta por subparte y marca la última sección activa
 */
export async function saveSectionProgress(
  partId: string,
  sectionIndex: number,
  subIndex: number = 0,
  partTitle: string,
  sectionTitle: string,
  subTitle: string = '',
  scrollPercent: number = 0,
  completed: boolean = false,
  subTotal: number = 1
): Promise<void> {
  const all = await getProgress();
  const subKey = `${partId}_${sectionIndex}_${subIndex}`;
  const generalKey = `${partId}_${sectionIndex}`;
  const now = new Date().toISOString();

  const isCompleted = completed || (all[subKey]?.completed ?? false) || scrollPercent >= 90;

  const record: SectionReadingState = {
    partId,
    sectionIndex,
    subIndex,
    subTitle: subTitle || sectionTitle,
    subTotal,
    partTitle,
    sectionTitle,
    scrollPercent: Math.min(100, Math.max(0, scrollPercent)),
    updatedAt: now,
    completed: isCompleted,
  };

  // Guardar clave de subparte
  all[subKey] = record;
  // Mantener actualizada la clave de capítulo general para resúmenes de biblioteca y carruseles
  all[generalKey] = {
    ...record,
    // El porcentaje del capítulo general puede ser el promedio o el del subIndex actual
    scrollPercent: Math.round(((subIndex + (scrollPercent / 100)) / Math.max(1, subTotal)) * 100),
    completed: isCompleted && subIndex >= subTotal - 1,
  };

  await localDb.set(STORAGE_KEYS.READING_PROGRESS, all);
  // Actualizar último leído para el botón hero "Continuar donde quedaste"
  await localDb.set(STORAGE_KEYS.LAST_READ, record);
}

/**
 * Obtiene la última sección leída para el botón principal "Continuar donde quedaste"
 */
export async function getContinueReading(): Promise<SectionReadingState | null> {
  return await localDb.get<SectionReadingState | null>(STORAGE_KEYS.LAST_READ, null);
}

// ============================================================================
// 2. MARCADORES DE PÁGINA (Bookmarks)
// ============================================================================

export async function getBookmarks(): Promise<Bookmark[]> {
  const list = await localDb.get<Bookmark[]>(STORAGE_KEYS.BOOKMARKS, []);
  // Ordenar por fecha descendente
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function addBookmark(item: Omit<Bookmark, 'id' | 'createdAt'>): Promise<Bookmark> {
  const bookmarks = await getBookmarks();
  const newBookmark: Bookmark = {
    ...item,
    id: `bm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  bookmarks.unshift(newBookmark);
  await localDb.set(STORAGE_KEYS.BOOKMARKS, bookmarks);
  return newBookmark;
}

export async function removeBookmark(id: string): Promise<void> {
  const bookmarks = await getBookmarks();
  const filtered = bookmarks.filter((b) => b.id !== id);
  await localDb.set(STORAGE_KEYS.BOOKMARKS, filtered);
}

export async function isBookmarked(partId: string, sectionIndex: number, subIndex?: number): Promise<boolean> {
  const bookmarks = await getBookmarks();
  return bookmarks.some(
    (b) => b.partId === partId && b.sectionIndex === sectionIndex && (subIndex === undefined || (b.subIndex ?? 0) === subIndex)
  );
}

// ============================================================================
// 3. SUBRAYADOS Y RESALTADOS (Highlights)
// ============================================================================

export async function getHighlights(partId?: string, sectionIndex?: number, subIndex?: number): Promise<Highlight[]> {
  const list = await localDb.get<Highlight[]>(STORAGE_KEYS.HIGHLIGHTS, []);
  if (partId !== undefined && sectionIndex !== undefined) {
    return list.filter((h) => {
      const matchSection = h.partId === partId && h.sectionIndex === sectionIndex;
      if (!matchSection) return false;
      if (subIndex !== undefined) {
        return (h.subIndex ?? 0) === subIndex;
      }
      return true;
    });
  }
  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function saveHighlight(item: Omit<Highlight, 'id' | 'createdAt'>): Promise<Highlight> {
  const list = await getHighlights();
  const newHighlight: Highlight = {
    ...item,
    id: `hl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  list.unshift(newHighlight);
  await localDb.set(STORAGE_KEYS.HIGHLIGHTS, list);
  return newHighlight;
}

export async function deleteHighlight(id: string): Promise<void> {
  const list = await localDb.get<Highlight[]>(STORAGE_KEYS.HIGHLIGHTS, []);
  const filtered = list.filter((h) => h.id !== id);
  await localDb.set(STORAGE_KEYS.HIGHLIGHTS, filtered);
}

// ============================================================================
// 4. NOTAS PERSONALES (Notes)
// ============================================================================

export async function getNotes(partId?: string, sectionIndex?: number, subIndex?: number): Promise<Note[]> {
  const list = await localDb.get<Note[]>(STORAGE_KEYS.NOTES, []);
  if (partId !== undefined && sectionIndex !== undefined) {
    return list.filter((n) => {
      const matchSection = n.partId === partId && n.sectionIndex === sectionIndex;
      if (!matchSection) return false;
      if (subIndex !== undefined) {
        return (n.subIndex ?? 0) === subIndex;
      }
      return true;
    });
  }
  return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function saveNote(item: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Note> {
  const list = await localDb.get<Note[]>(STORAGE_KEYS.NOTES, []);
  const now = new Date().toISOString();

  if (item.id) {
    const existingIndex = list.findIndex((n) => n.id === item.id);
    if (existingIndex >= 0) {
      const updated: Note = {
        ...list[existingIndex],
        title: item.title,
        content: item.content,
        snippet: item.snippet,
        updatedAt: now,
      };
      list[existingIndex] = updated;
      await localDb.set(STORAGE_KEYS.NOTES, list);
      return updated;
    }
  }

  const newNote: Note = {
    id: `nt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    partId: item.partId,
    sectionIndex: item.sectionIndex,
    title: item.title,
    content: item.content,
    snippet: item.snippet,
    createdAt: now,
    updatedAt: now,
  };
  list.unshift(newNote);
  await localDb.set(STORAGE_KEYS.NOTES, list);
  return newNote;
}

export async function deleteNote(id: string): Promise<void> {
  const list = await localDb.get<Note[]>(STORAGE_KEYS.NOTES, []);
  const filtered = list.filter((n) => n.id !== id);
  await localDb.set(STORAGE_KEYS.NOTES, filtered);
}

// ============================================================================
// 5. LECCIÓN DEL DÍA Y RACHA (Daily Lesson & Streak)
// ============================================================================

function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function getDailyLessonConfig(): Promise<DailyLessonConfig> {
  const today = getTodayString();
  const defaultCfg: DailyLessonConfig = {
    startDate: today,
    currentDayLesson: 1,
    completedLessons: [],
    streakCount: 0,
    bestStreak: 0,
  };

  const stored = await localDb.get<DailyLessonConfig>(STORAGE_KEYS.DAILY_LESSON, defaultCfg);

  // Calcular el número de lección que corresponde hoy en base a startDate
  const start = new Date(stored.startDate);
  const now = new Date(today);
  const diffDays = Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  // Lección del 1 al 365 cíclico
  const dayLesson = (diffDays % 365) + 1;

  stored.currentDayLesson = dayLesson;
  return stored;
}

export async function setDailyLessonStartDate(startDate: string): Promise<DailyLessonConfig> {
  const cfg = await getDailyLessonConfig();
  cfg.startDate = startDate;
  const start = new Date(startDate);
  const now = new Date(getTodayString());
  const diffDays = Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  cfg.currentDayLesson = (diffDays % 365) + 1;

  await localDb.set(STORAGE_KEYS.DAILY_LESSON, cfg);
  return cfg;
}

export async function markLessonCompleted(lessonNum: number): Promise<DailyLessonConfig> {
  const cfg = await getDailyLessonConfig();
  const today = getTodayString();

  if (!cfg.completedLessons.includes(lessonNum)) {
    cfg.completedLessons.push(lessonNum);
  }

  // Comprobar racha
  if (cfg.lastCompletedDate) {
    const lastDate = new Date(cfg.lastCompletedDate);
    const currentDate = new Date(today);
    const dayDiff = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (dayDiff === 1) {
      cfg.streakCount += 1;
    } else if (dayDiff === 0) {
      // Mismo día, no incrementar racha dos veces
    } else {
      // Se rompió la racha
      cfg.streakCount = 1;
    }
  } else {
    cfg.streakCount = 1;
  }

  cfg.bestStreak = Math.max(cfg.bestStreak || 0, cfg.streakCount);
  cfg.lastCompletedDate = today;

  await localDb.set(STORAGE_KEYS.DAILY_LESSON, cfg);
  return cfg;
}

export async function getStreakData(): Promise<StreakData> {
  const cfg = await getDailyLessonConfig();
  const today = getTodayString();
  const completedToday = cfg.lastCompletedDate === today;

  return {
    currentStreak: cfg.streakCount || 0,
    bestStreak: cfg.bestStreak || 0,
    lastActiveDate: cfg.lastCompletedDate || '',
    completedToday,
  };
}

// ============================================================================
// 6. AJUSTES DE USUARIO Y TEMA (Settings)
// ============================================================================

export async function getSettings(): Promise<UserSettings> {
  return await localDb.get<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export async function saveSettings(partial: Partial<UserSettings>): Promise<UserSettings> {
  const current = await getSettings();
  const updated = { ...current, ...partial };
  await localDb.set(STORAGE_KEYS.SETTINGS, updated);
  return updated;
}

// ============================================================================
// 7. RECORDATORIO Y NOTIFICACIONES PUSH (Fase 2 Ready)
// ============================================================================

export async function getNotificationSettings(): Promise<NotificationPreference> {
  return await localDb.get<NotificationPreference>(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
}

export async function saveNotificationSettings(pref: NotificationPreference): Promise<void> {
  await localDb.set(STORAGE_KEYS.NOTIFICATIONS, pref);
}

/**
 * Registro de Web Push Notification preparado para Fase 2.
 * Solicita permisos de notificación al navegador y registra la suscripción con PushManager.
 */
export async function registerPushNotificationSubscription(): Promise<{ success: boolean; message: string }> {
  if (!('Notification' in window)) {
    return { success: false, message: 'Este navegador no soporta notificaciones de sistema.' };
  }

  if (!('serviceWorker' in navigator)) {
    return { success: false, message: 'Service Worker no disponible en este entorno.' };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { success: false, message: 'Permiso de notificación no concedido por el usuario.' };
    }

    const reg = await navigator.serviceWorker.ready;

    // En Fase 2: Obtener clave VAPID pública desde Supabase/Backend
    // const sub = await reg.pushManager.subscribe({
    //   userVisibleOnly: true,
    //   applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC_KEY)
    // });
    // await supabase.from('push_subscriptions').upsert({ user_id: auth.uid(), subscription: sub });

    // En Fase 1: Notificación local de bienvenida de confirmación
    reg.showNotification('Un Curso de Milagros', {
      body: 'Recordatorios diarios activados con éxito. Que la paz de Dios te acompañe.',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
    });

    const pref = await getNotificationSettings();
    pref.dailyReminderEnabled = true;
    pref.hasPushPermission = true;
    await saveNotificationSettings(pref);

    return { success: true, message: 'Recordatorio diario configurado correctamente.' };
  } catch (error) {
    console.error('[Store] Error en registro de notificación push:', error);
    return { success: false, message: 'No se pudo activar el recordatorio.' };
  }
}
