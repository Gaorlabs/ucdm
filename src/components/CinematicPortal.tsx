import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, ArrowRight, X } from 'lucide-react';

interface CinematicPortalProps {
  onComplete: () => void;
  autoPlayDuration?: number; // en milisegundos, por defecto 6200ms (ritmo pausado y solemne)
}

export const CinematicPortal: React.FC<CinematicPortalProps> = ({
  onComplete,
  autoPlayDuration = 6200,
}) => {
  const [phase, setPhase] = useState<'igniting' | 'portal_open' | 'title_reveal' | 'shockwave' | 'dissolving'>('igniting');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Sintetizador Web Audio API: Acorde armónico cinematográfico en 432 Hz
  const playCinematicChime = (enabled: boolean) => {
    if (!enabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      // Frecuencias armónicas basadas en 432 Hz y su quinta áurea con resonancia prolongada
      const freqs = [
        { f: 108, type: 'sine' as OscillatorType, vol: 0.28, decay: 5.5 }, // Subgrave de impacto (Ta-dum profundo)
        { f: 216, type: 'triangle' as OscillatorType, vol: 0.20, decay: 5.0 }, // Calidez orquestal
        { f: 432, type: 'sine' as OscillatorType, vol: 0.24, decay: 5.8 }, // Nota raíz de paz y presencia
        { f: 648, type: 'sine' as OscillatorType, vol: 0.16, decay: 4.8 }, // Quinta celestial
        { f: 864, type: 'sine' as OscillatorType, vol: 0.14, decay: 4.2 }, // Campana luminosa
        { f: 1296, type: 'triangle' as OscillatorType, vol: 0.09, decay: 3.5 }, // Brillo estelar
      ];

      // Master gain con envolvente lenta y majestuosa
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.01, now);
      masterGain.gain.exponentialRampToValueAtTime(0.75, now + 0.6);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + 6.2);
      masterGain.connect(ctx.destination);

      freqs.forEach(({ f, type, vol, decay }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(f, now);

        // Micro vibrato suave para riqueza de sonido orquestal
        if (f > 200) {
          osc.frequency.exponentialRampToValueAtTime(f * 1.003, now + 2.5);
        }

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(vol, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + decay + 0.1);
      });
    } catch {
      // Ignorar si el navegador bloquea la reproducción automática sin interacción
    }
  };

  // Canvas de partículas y polvo celestial cósmico
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Generar partículas estelares
    const particleCount = 75;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.2 + 0.8,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4 - 0.2, // Ligera elevación
      alpha: Math.random() * 0.7 + 0.3,
      alphaSpeed: (Math.random() * 0.02 + 0.01) * (Math.random() > 0.5 ? 1 : -1),
      color: Math.random() > 0.3 ? '#fef08a' : '#f59e0b',
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.alpha += p.alphaSpeed;

        if (p.alpha > 0.9 || p.alpha < 0.2) {
          p.alphaSpeed = -p.alphaSpeed;
        }

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, p.alpha));
        ctx.shadowBlur = p.size * 3;
        ctx.shadowColor = '#f59e0b';
        ctx.fill();
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  // Secuencia temporal de la animación estilo Netflix / Marvel
  useEffect(() => {
    // Intentar sonido inicial
    playCinematicChime(soundEnabled);

    // Fase 1: Ignición del portal y expansión de anillos concéntricos
    const t1 = setTimeout(() => {
      setPhase('portal_open');
    }, 1200);

    // Fase 2: Revelación monumental del título con brillo áureo
    const t2 = setTimeout(() => {
      setPhase('title_reveal');
    }, 2700);

    // Fase 3: Transición suave al curso
    const t3 = setTimeout(() => {
      triggerExit();
    }, autoPlayDuration);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [autoPlayDuration]);

  // Transición final con estallido de luz
  const triggerExit = () => {
    setPhase('shockwave');
    setTimeout(() => {
      setPhase('dissolving');
      setTimeout(() => {
        onComplete();
      }, 600);
    }, 550);
  };

  const handleUserClick = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      playCinematicChime(soundEnabled);
    }
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playCinematicChime(true);
    }
  };

  return (
    <div
      onClick={handleUserClick}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-slate-950 text-white select-none transition-opacity duration-500 ${
        phase === 'dissolving' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 1. Canvas de partículas estelares de fondo */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />

      {/* 2. Nebulosas celestiales y degradados profundos */}
      <div className="absolute inset-0 bg-radial from-amber-500/10 via-slate-950/80 to-slate-950 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-amber-500/15 rounded-full blur-[130px] pointer-events-none animate-portal-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/15 rounded-full blur-[90px] pointer-events-none" />

      {/* 3. Haz de luz anamórfico estilo cine / Marvel */}
      <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[3px] bg-gradient-to-r from-transparent via-amber-300 to-transparent opacity-60 blur-xs pointer-events-none" />
      <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-24 bg-gradient-to-r from-transparent via-amber-400/20 to-transparent blur-xl pointer-events-none" />

      {/* 4. Barra superior con Controles (Audio y Saltar) */}
      <div className="absolute top-6 left-6 right-6 z-40 flex items-center justify-between">
        {/* Toggle de sonido armónico */}
        <button
          onClick={toggleSound}
          title={soundEnabled ? 'Silenciar portal' : 'Activar sonido cinematográfico'}
          className="flex items-center gap-2 rounded-full border border-amber-500/30 bg-slate-950/70 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-amber-300 hover:border-amber-400 hover:bg-slate-900 transition-all cursor-pointer shadow-lg"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-4 w-4 text-amber-400 animate-pulse" />
              <span className="hidden sm:inline">Sonido activado</span>
            </>
          ) : (
            <>
              <VolumeX className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">Sonido silenciado</span>
            </>
          )}
        </button>

        {/* Botón de Saltar Intro (Como Netflix) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            triggerExit();
          }}
          className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/80 backdrop-blur-md px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:border-amber-400/60 hover:bg-slate-900 transition-all cursor-pointer shadow-lg active:scale-95"
        >
          <span>Saltar intro</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 5. EL PORTAL CENTRAL (Geometría Sagrada / Stargate de Milagros) */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center w-72 h-72 sm:w-96 sm:h-96">
          {/* Anillo de ondas expansivas en salida */}
          {phase === 'shockwave' && (
            <div className="absolute inset-0 rounded-full border-4 border-amber-300 shadow-[0_0_120px_#f59e0b] animate-shockwave pointer-events-none" />
          )}

          {/* Anillo 1: Exterior con marcas estelares en rotación lenta */}
          <div className="absolute inset-0 rounded-full border border-amber-500/25 animate-portal-spin pointer-events-none">
            {/* 8 glifos estelares en los cuadrantes */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <div
                key={deg}
                className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-amber-400 rounded-full shadow-[0_0_8px_#f59e0b]"
                style={{
                  transform: `rotate(${deg}deg) translate(0, -${window.innerWidth < 640 ? 140 : 188}px)`,
                }}
              />
            ))}
          </div>

          {/* Anillo 2: Rotación inversa con trazos de luz */}
          <div className="absolute inset-6 rounded-full border border-dashed border-amber-400/40 animate-portal-spin-reverse pointer-events-none" />

          {/* Anillo 3: Geometría sagrada concéntrica */}
          <div className="absolute inset-12 rounded-full border border-amber-500/30 pointer-events-none flex items-center justify-center">
            {/* Triángulos entrelazados (Sello de Paz de UCDM) */}
            <svg
              className={`w-36 h-36 sm:w-48 sm:h-48 transition-all duration-1000 ${
                phase === 'igniting' ? 'opacity-30 scale-75' : 'opacity-85 scale-100 animate-cinematic-glow'
              }`}
              viewBox="0 0 100 100"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.2"
            >
              <circle cx="50" cy="50" r="46" strokeDasharray="2 3" opacity="0.6" />
              <circle cx="50" cy="50" r="32" opacity="0.8" />
              <circle cx="50" cy="50" r="18" strokeWidth="1.6" />
              <polygon points="50,6 88,72 12,72" opacity="0.65" />
              <polygon points="50,94 88,28 12,28" opacity="0.65" />
            </svg>
          </div>

          {/* Singularidad de luz radiante en el centro (Núcleo) */}
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-all duration-700 pointer-events-none ${
              phase === 'igniting'
                ? 'w-3 h-3 blur-xs opacity-50'
                : 'w-8 h-8 sm:w-10 sm:h-10 blur-xs opacity-95 shadow-[0_0_60px_#ffffff,0_0_120px_#f59e0b]'
            }`}
          />
        </div>

        {/* 6. TÍTULO Y REVELACIÓN CINEMATOGRÁFICA */}
        <div
          className={`mt-4 sm:mt-6 text-center max-w-2xl px-4 transition-all duration-1200 transform ${
            phase === 'title_reveal' || phase === 'shockwave'
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-6 scale-95'
          }`}
        >
          {/* Subtítulo preliminar */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] sm:text-xs font-bold tracking-[0.25em] text-amber-300 uppercase mb-3">
            <Sparkles className="h-3 w-3 text-amber-400" />
            <span>PORTAL DE INGRESO</span>
          </div>

          {/* Nombre Monumental */}
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.15em] sm:tracking-[0.25em] uppercase shimmer-gold-text drop-shadow-[0_10px_35px_rgba(245,158,11,0.5)]">
            UN CURSO DE MILAGROS
          </h1>

          {/* Cita Sagrada de Apertura */}
          <p className="mt-4 font-reader-serif text-sm sm:text-base md:text-lg italic text-amber-100/90 leading-relaxed max-w-lg mx-auto">
            &ldquo;Nada real puede ser amenazado. Nada irreal existe. En esto reside la paz de Dios.&rdquo;
          </p>

          {/* Botón de entrada inmediata */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                triggerExit();
              }}
              className="group flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 px-7 py-3.5 text-xs sm:text-sm font-bold text-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_50px_rgba(245,158,11,0.7)] transition-all duration-300 active:scale-95 cursor-pointer"
            >
              <span>Entrar al Curso</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* 7. Barra de carga sutil al pie de página */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500 transition-all ease-linear"
          style={{
            width: phase === 'shockwave' || phase === 'dissolving' ? '100%' : '100%',
            transitionDuration: `${autoPlayDuration}ms`,
          }}
        />
      </div>
    </div>
  );
};
