/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * SERVICIO DE LIBRO - GESTIÓN Y CARGA OPTIMIZADA CON SEGMENTACIÓN JERÁRQUICA
 * 
 * Diseñado para cargar por partes y por subsecciones sin saturar la memoria del DOM
 * cuando se trabaje con el archivo completo de 3 MB o superior.
 */

import { LibroData, Parte, SearchResult, Seccion, SubSeccion } from '../types';

let cachedBook: LibroData | null = null;
let bookLoadingPromise: Promise<LibroData> | null = null;

/**
 * Carga los datos del libro desde /libro.json con respaldo en caché en memoria y Service Worker.
 */
export async function loadBook(): Promise<LibroData> {
  if (cachedBook) {
    return cachedBook;
  }

  if (bookLoadingPromise) {
    return bookLoadingPromise;
  }

  bookLoadingPromise = (async () => {
    try {
      const response = await fetch('/libro.json', { cache: 'default' });
      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status} al cargar /libro.json`);
      }
      const data: LibroData = await response.json();
      cachedBook = enrichBookData(data);
      return cachedBook;
    } catch (err) {
      console.warn('[BookService] No se pudo cargar /libro.json, intentando muestra:', err);
      // Intento de fallback
      const fallback = await fetch('/assets/aistudio/libro-muestra_75f2167f.json');
      const data: LibroData = await fallback.json();
      cachedBook = enrichBookData(data);
      return cachedBook;
    } finally {
      bookLoadingPromise = null;
    }
  })();

  return bookLoadingPromise;
}

/**
 * Divide el markdown de un capítulo en subpartes individuales basadas en encabezados `##`.
 * Esto evita los scrolls infinitos de 5.000 palabras y permite lecturas dosificadas de 3 a 5 min.
 */
function parseSubsections(chapterTitle: string, md: string): SubSeccion[] {
  if (!md || !md.trim()) {
    return [
      {
        subIndex: 0,
        subTitle: chapterTitle,
        displayTitle: chapterTitle,
        md: '',
        palabrasAprox: 0,
        minutosLectura: 1,
      },
    ];
  }

  // Dividir por líneas que comiencen con ## (subtemas del curso)
  const lines = md.split(/\r?\n/);
  const blocks: { title: string; lines: string[] }[] = [];
  let currentTitle = '';
  let currentLines: string[] = [];

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.+)$/);
    if (headingMatch) {
      if (currentTitle || currentLines.length > 0) {
        blocks.push({
          title: currentTitle || 'Introducción del capítulo',
          lines: currentLines,
        });
      }
      currentTitle = headingMatch[1].trim();
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }

  if (currentTitle || currentLines.length > 0) {
    blocks.push({
      title: currentTitle || 'Introducción del capítulo',
      lines: currentLines,
    });
  }

  // Si no contiene encabezados ## o solo 1 bloque
  if (blocks.length <= 1) {
    const content = md.trim();
    const words = content.split(/\s+/).filter(Boolean).length;
    return [
      {
        subIndex: 0,
        subTitle: chapterTitle,
        displayTitle: chapterTitle,
        md: content,
        palabrasAprox: words,
        minutosLectura: Math.max(1, Math.ceil(words / 180)),
      },
    ];
  }

  // Si tiene 2 o más subtemas, construir las unidades de lectura organizadas
  return blocks
    .map((b, idx) => {
      const content = b.lines.join('\n').trim();
      const words = content.split(/\s+/).filter(Boolean).length;
      const cleanSubTitle = b.title.replace(/^#+\s*/, '').trim();
      return {
        subIndex: idx,
        subTitle: cleanSubTitle,
        displayTitle: `${chapterTitle} • Parte ${idx + 1}: ${cleanSubTitle}`,
        md: content,
        palabrasAprox: words,
        minutosLectura: Math.max(1, Math.ceil(words / 180)),
      };
    })
    .filter((s) => s.palabrasAprox > 0 || blocks.length === 1);
}

/**
 * Añade metadatos calculados y desglosa cada capítulo en sus subpartes
 */
function enrichBookData(data: LibroData): LibroData {
  return {
    ...data,
    partes: data.partes.map((parte) => ({
      ...parte,
      secciones: parte.secciones.map((sec) => {
        const subsecciones = parseSubsections(sec.titulo, sec.md);
        const totalWords = subsecciones.reduce((acc, curr) => acc + curr.palabrasAprox, 0);
        const totalMinutes = subsecciones.reduce((acc, curr) => acc + curr.minutosLectura, 0);

        return {
          ...sec,
          palabrasAprox: totalWords,
          minutosLectura: totalMinutes,
          subsecciones,
          totalSubsecciones: subsecciones.length,
        };
      }),
    })),
  };
}

/**
 * Obtiene la estructura general con desglose de capítulos y subpartes
 */
export async function getBookOverview() {
  const book = await loadBook();
  return {
    titulo: book.titulo,
    partes: book.partes.map((p) => ({
      id: p.id,
      titulo: p.titulo,
      totalSecciones: p.secciones.length,
      secciones: p.secciones.map((s, idx) => ({
        index: idx,
        titulo: s.titulo,
        minutosLectura: s.minutosLectura || 2,
        subsecciones: (s.subsecciones || []).map((sub) => ({
          subIndex: sub.subIndex,
          subTitle: sub.subTitle,
          displayTitle: sub.displayTitle,
          minutosLectura: sub.minutosLectura,
        })),
      })),
    })),
  };
}

/**
 * Obtiene una parte específica por ID
 */
export async function getPart(partId: string): Promise<Parte | null> {
  const book = await loadBook();
  return book.partes.find((p) => p.id === partId) || null;
}

/**
 * Carga una única subparte específica a la vez con enlaces hacia la anterior y siguiente.
 * Esto garantiza que el DOM nunca maneje 3 MB de una sola vez y el lector lea dosificado.
 */
export async function getSection(partId: string, sectionIndex: number, subIndex: number = 0) {
  const book = await loadBook();
  const partIndex = book.partes.findIndex((p) => p.id === partId);
  if (partIndex === -1) return null;

  const currentPart = book.partes[partIndex];
  if (sectionIndex < 0 || sectionIndex >= currentPart.secciones.length) return null;

  const seccion = currentPart.secciones[sectionIndex];
  const subsecciones = seccion.subsecciones || [];
  const validSubIndex = Math.max(0, Math.min(subsecciones.length - 1, subIndex));
  const subseccion = subsecciones[validSubIndex] || {
    subIndex: 0,
    subTitle: seccion.titulo,
    displayTitle: seccion.titulo,
    md: seccion.md,
    palabrasAprox: seccion.palabrasAprox || 0,
    minutosLectura: seccion.minutosLectura || 2,
  };

  // Navegación Anterior
  let prev: {
    partId: string;
    sectionIndex: number;
    subIndex: number;
    title: string;
    displayTitle: string;
  } | null = null;

  if (validSubIndex > 0) {
    const prevSub = subsecciones[validSubIndex - 1];
    prev = {
      partId: currentPart.id,
      sectionIndex,
      subIndex: validSubIndex - 1,
      title: prevSub.subTitle,
      displayTitle: prevSub.displayTitle,
    };
  } else if (sectionIndex > 0) {
    const prevSec = currentPart.secciones[sectionIndex - 1];
    const prevSubTotal = prevSec.subsecciones?.length || 1;
    const prevLastSub = prevSec.subsecciones?.[prevSubTotal - 1];
    prev = {
      partId: currentPart.id,
      sectionIndex: sectionIndex - 1,
      subIndex: prevSubTotal - 1,
      title: prevLastSub?.subTitle || prevSec.titulo,
      displayTitle: prevLastSub?.displayTitle || prevSec.titulo,
    };
  } else if (partIndex > 0) {
    const prevPart = book.partes[partIndex - 1];
    const prevLastSecIdx = prevPart.secciones.length - 1;
    const prevSec = prevPart.secciones[prevLastSecIdx];
    const prevSubTotal = prevSec.subsecciones?.length || 1;
    const prevLastSub = prevSec.subsecciones?.[prevSubTotal - 1];
    prev = {
      partId: prevPart.id,
      sectionIndex: prevLastSecIdx,
      subIndex: prevSubTotal - 1,
      title: prevLastSub?.subTitle || prevSec.titulo,
      displayTitle: prevLastSub?.displayTitle || prevSec.titulo,
    };
  }

  // Navegación Siguiente
  let next: {
    partId: string;
    sectionIndex: number;
    subIndex: number;
    title: string;
    displayTitle: string;
  } | null = null;

  if (validSubIndex < subsecciones.length - 1) {
    const nextSub = subsecciones[validSubIndex + 1];
    next = {
      partId: currentPart.id,
      sectionIndex,
      subIndex: validSubIndex + 1,
      title: nextSub.subTitle,
      displayTitle: nextSub.displayTitle,
    };
  } else if (sectionIndex < currentPart.secciones.length - 1) {
    const nextSec = currentPart.secciones[sectionIndex + 1];
    const nextFirstSub = nextSec.subsecciones?.[0];
    next = {
      partId: currentPart.id,
      sectionIndex: sectionIndex + 1,
      subIndex: 0,
      title: nextFirstSub?.subTitle || nextSec.titulo,
      displayTitle: nextFirstSub?.displayTitle || nextSec.titulo,
    };
  } else if (partIndex < book.partes.length - 1) {
    const nextPart = book.partes[partIndex + 1];
    if (nextPart.secciones.length > 0) {
      const nextSec = nextPart.secciones[0];
      const nextFirstSub = nextSec.subsecciones?.[0];
      next = {
        partId: nextPart.id,
        sectionIndex: 0,
        subIndex: 0,
        title: nextFirstSub?.subTitle || nextSec.titulo,
        displayTitle: nextFirstSub?.displayTitle || nextSec.titulo,
      };
    }
  }

  return {
    parte: currentPart,
    seccion,
    subseccion,
    sectionIndex,
    subIndex: validSubIndex,
    totalSubsecciones: subsecciones.length,
    prev,
    next,
    totalSectionsInPart: currentPart.secciones.length,
  };
}

/**
 * Obtiene todas las lecciones del Libro de Ejercicios
 */
export async function getAllLessons(): Promise<Array<{
  number: number;
  titulo: string;
  partId: string;
  sectionIndex: number;
  mdPreview: string;
}>> {
  const book = await loadBook();
  const ejerciciosPart = book.partes.find((p) => p.id === 'ejercicios');
  if (!ejerciciosPart) return [];

  const results: Array<{
    number: number;
    titulo: string;
    partId: string;
    sectionIndex: number;
    mdPreview: string;
  }> = [];

  ejerciciosPart.secciones.forEach((sec, idx) => {
    // Buscar patrón "Lección X"
    const match = sec.titulo.match(/Lección\s+(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      const preview = (sec.md || '').replace(/[#*`_]/g, '').trim().substring(0, 120);
      results.push({
        number: num,
        titulo: sec.titulo,
        partId: 'ejercicios',
        sectionIndex: idx,
        mdPreview: preview,
      });
    }
  });

  return results.sort((a, b) => a.number - b.number);
}

/**
 * Busca una lección específica por su número (1 a 365)
 */
export async function getLessonByNumber(lessonNum: number) {
  const book = await loadBook();
  const ejerciciosPart = book.partes.find((p) => p.id === 'ejercicios');
  if (!ejerciciosPart) return null;

  let sectionIndex = ejerciciosPart.secciones.findIndex((sec) => {
    const match = sec.titulo.match(new RegExp(`Lección\\s+${lessonNum}\\b`, 'i'));
    return Boolean(match);
  });

  if (sectionIndex === -1) {
    const availableLessons = ejerciciosPart.secciones
      .map((s, idx) => ({ s, idx, match: s.titulo.match(/Lección\s+(\d+)/i) }))
      .filter((item) => item.match !== null);

    if (availableLessons.length > 0) {
      const modIdx = (lessonNum - 1) % availableLessons.length;
      sectionIndex = availableLessons[modIdx].idx;
    } else {
      sectionIndex = 0;
    }
  }

  return {
    parte: ejerciciosPart,
    seccion: ejerciciosPart.secciones[sectionIndex],
    sectionIndex,
    subIndex: 0,
    lessonNumber: lessonNum,
  };
}

/**
 * Búsqueda de texto completo con referencia directa a subparte
 */
export async function searchBook(query: string): Promise<SearchResult[]> {
  const cleanQuery = (query || '').trim().toLowerCase();
  if (!cleanQuery || cleanQuery.length < 2) return [];

  const book = await loadBook();
  const results: SearchResult[] = [];

  for (const parte of book.partes) {
    parte.secciones.forEach((seccion, sectionIndex) => {
      const subsecciones = seccion.subsecciones || [];

      subsecciones.forEach((sub, subIdx) => {
        const titleLower = sub.subTitle.toLowerCase();
        const contentLower = (sub.md || '').toLowerCase();

        if (titleLower.includes(cleanQuery) || contentLower.includes(cleanQuery)) {
          let count = 0;
          let pos = contentLower.indexOf(cleanQuery);
          let firstPos = pos;
          while (pos !== -1) {
            count++;
            pos = contentLower.indexOf(cleanQuery, pos + cleanQuery.length);
          }
          if (titleLower.includes(cleanQuery)) count++;

          let snippet = '';
          if (firstPos !== -1) {
            const start = Math.max(0, firstPos - 60);
            const end = Math.min(sub.md.length, firstPos + cleanQuery.length + 80);
            snippet = (start > 0 ? '...' : '') + sub.md.substring(start, end).replace(/\n+/g, ' ') + (end < sub.md.length ? '...' : '');
          } else {
            snippet = sub.md.substring(0, 140).replace(/\n+/g, ' ') + '...';
          }

          results.push({
            partId: parte.id,
            partTitle: parte.titulo,
            sectionIndex,
            subIndex: subIdx,
            sectionTitle: seccion.titulo,
            subTitle: sub.subTitle,
            snippet,
            matchCount: count,
          });
        }
      });
    });
  }

  return results.sort((a, b) => b.matchCount - a.matchCount);
}
