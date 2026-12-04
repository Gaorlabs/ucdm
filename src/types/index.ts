/**
 * Tipos de datos para "Un Curso de Milagros" PWA
 */

export interface SubSeccion {
  subIndex: number; // 0-indexed dentro del capítulo
  subTitle: string; // ej: "I. Principios de los milagros"
  displayTitle: string; // ej: "Capítulo 1 • Parte 1: Principios de los milagros"
  md: string;
  palabrasAprox: number;
  minutosLectura: number;
}

export interface Seccion {
  titulo: string; // ej: "Capítulo 1 – El Significado De Los Milagros"
  md: string;
  // Campos calculados para optimización
  palabrasAprox?: number;
  minutosLectura?: number;
  // Desglose en unidades de lectura si el capítulo contiene subtemas
  subsecciones?: SubSeccion[];
  totalSubsecciones?: number;
}

export interface Parte {
  id: string; // 'texto' | 'ejercicios' | 'manual' | etc.
  titulo: string;
  secciones: Seccion[];
}

export interface LibroData {
  titulo: string;
  partes: Parte[];
}

export interface SectionReadingState {
  partId: string;
  sectionIndex: number;
  subIndex?: number;
  subTitle?: string;
  subTotal?: number;
  partTitle: string;
  sectionTitle: string;
  scrollPercent: number;
  updatedAt: string;
  completed?: boolean;
}

export interface ContinueReadingItem extends SectionReadingState {
  previewText?: string;
  partName: string;
}

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink';

export interface Highlight {
  id: string;
  partId: string;
  sectionIndex: number;
  subIndex?: number;
  color: HighlightColor;
  text: string;
  paragraphIndex?: number;
  note?: string;
  createdAt: string;
}

export interface Note {
  id: string;
  partId: string;
  sectionIndex: number;
  subIndex?: number;
  title: string;
  content: string;
  snippet?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  partId: string;
  sectionIndex: number;
  subIndex?: number;
  partTitle: string;
  sectionTitle: string;
  subTitle?: string;
  scrollPercent: number;
  excerpt: string;
  createdAt: string;
}

export interface DailyLessonConfig {
  startDate: string; // Formato YYYY-MM-DD
  currentDayLesson: number; // 1 a 365
  completedLessons: number[]; // Lista de números de lecciones completadas
  lastCompletedDate?: string;
  streakCount: number;
  bestStreak: number;
}

export interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string;
  completedToday: boolean;
}

export type ThemeMode = 'dark' | 'light' | 'sepia' | 'system';
export type FontSize = 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type LineSpacing = 'normal' | 'relaxed' | 'loose';
export type ContentWidth = 'narrow' | 'medium' | 'wide';
export type ReaderFont = 'serif' | 'sans';

export interface UserSettings {
  theme: ThemeMode;
  fontSize: FontSize;
  lineSpacing: LineSpacing;
  contentWidth: ContentWidth;
  readerFont: ReaderFont;
  autoSaveScroll: boolean;
  reducedMotion: boolean;
}

export interface NotificationPreference {
  dailyReminderEnabled: boolean;
  reminderTime: string; // e.g. "08:00"
  hasPushPermission: boolean;
}

export interface SearchResult {
  partId: string;
  partTitle: string;
  sectionIndex: number;
  subIndex?: number;
  sectionTitle: string;
  subTitle?: string;
  snippet: string;
  matchCount: number;
}
