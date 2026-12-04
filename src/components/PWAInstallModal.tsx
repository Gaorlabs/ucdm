import React, { useState } from 'react';
import { X, Download, Share, PlusSquare, CheckCircle, Sparkles, WifiOff, ShieldCheck, MoreVertical, Smartphone } from 'lucide-react';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
}) => {
  const [isAttempting, setIsAttempting] = useState(false);
  const [installStatus, setInstallStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    setIsAttempting(true);
    setInstallStatus(null);
    try {
      const success = await onInstall();
      if (success) {
        setInstallStatus('¡Instalación aceptada! Tu icono aparecerá limpio en la pantalla.');
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setInstallStatus('Por favor sigue las instrucciones manuales para instalar la app limpia.');
      }
    } catch {
      setInstallStatus('Sigue los pasos a continuación para instalar desde el menú del navegador.');
    } finally {
      setIsAttempting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-500/35 app-surface p-6 shadow-2xl app-text transition-colors">
        {/* Glow celestial de fondo */}
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 h-40 w-40 rounded-full bg-blue-600/10 blur-2xl pointer-events-none" />

        {/* Botón cerrar */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full app-surface-elevated app-text-muted hover:app-text transition cursor-pointer border app-border"
          aria-label="Cerrar modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header con icono nativo limpio de la app */}
        <div className="flex items-center gap-4 mb-5">
          <div className="relative group">
            <img
              src="/pwa-192x192.png"
              alt="Icono oficial Un Curso de Milagros"
              className="h-16 w-16 rounded-2xl shadow-xl border-2 border-amber-500/60 object-cover"
            />
            <div className="absolute -bottom-1.5 -right-1.5 bg-amber-500 text-slate-950 rounded-full p-0.5 shadow">
              <ShieldCheck className="h-3.5 w-3.5 stroke-[2.5]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 dark:text-amber-400 border border-amber-500/30">
                PWA WebAPK Oficial
              </span>
            </div>
            <h3 className="font-display text-lg font-bold app-text mt-0.5">Un Curso de Milagros</h3>
            <p className="text-xs app-text-muted">Instalación nativa sin marca de agua</p>
          </div>
        </div>

        {/* Ventajas de la experiencia nativa */}
        <div className="space-y-2 mb-5 rounded-2xl app-surface-elevated p-3.5 border app-border">
          <div className="flex items-center gap-2.5 text-xs app-text">
            <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
            <span className="font-medium">Icono limpio sin distintivo del navegador en tu inicio</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs app-text">
            <Smartphone className="h-4 w-4 text-amber-500 shrink-0" />
            <span className="font-medium">Ventana propia sin barras de búsqueda ni botones web</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs app-text">
            <WifiOff className="h-4 w-4 text-sky-500 shrink-0" />
            <span className="font-medium">Lectura y lección del día 100% offline</span>
          </div>
        </div>

        {/* Mensaje de estado dinámico */}
        {installStatus && (
          <div className="mb-4 text-xs font-semibold p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-500 dark:text-amber-300 text-center animate-in fade-in">
            {installStatus}
          </div>
        )}

        {/* Contenido condicional según plataforma y estado */}
        {isInstalled ? (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-center">
            <div className="inline-flex p-2 rounded-full bg-emerald-500/20 text-emerald-500 mb-2">
              <CheckCircle className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-300">¡App instalada correctamente!</p>
            <p className="text-xs app-text-muted mt-1 leading-relaxed">
              Ya estás disfrutando de la versión nativa. Puedes acceder siempre desde el icono de tu pantalla de inicio o cajón de aplicaciones.
            </p>
            <button
              onClick={onClose}
              className="mt-4 w-full rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-600 dark:text-emerald-300 py-2.5 text-xs font-bold transition cursor-pointer"
            >
              Continuar leyendo
            </button>
          </div>
        ) : isIOS ? (
          /* Guía específica para iOS Safari */
          <div className="space-y-3">
            <p className="text-xs font-semibold app-text">
              Instrucciones para iPhone y iPad (Safari):
            </p>
            <ol className="space-y-2.5 text-xs app-text list-decimal list-inside app-surface-elevated p-3.5 rounded-xl border app-border leading-relaxed">
              <li>
                Toca el botón <strong className="text-amber-500 inline-flex items-center gap-1 mx-1"><Share className="h-3 w-3" /> Compartir</strong> en Safari.
              </li>
              <li>
                Desplázate hacia abajo y elige <strong className="text-amber-500 inline-flex items-center gap-1 mx-1"><PlusSquare className="h-3 w-3" /> Añadir a pantalla de inicio</strong>.
              </li>
              <li>
                Pulsa <strong className="app-text font-bold">Añadir</strong> en la esquina superior derecha.
              </li>
            </ol>
            <button
              onClick={onClose}
              className="mt-2 w-full rounded-xl bg-amber-500 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 transition cursor-pointer"
            >
              Entendido
            </button>
          </div>
        ) : isInstallable ? (
          /* Android / Desktop con prompt nativo listo */
          <div>
            <button
              onClick={handleInstallClick}
              disabled={isAttempting}
              className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 active:scale-98 transition cursor-pointer disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>{isAttempting ? 'Abriendo instalador...' : 'Instalar Aplicación Nativa'}</span>
            </button>
            <p className="text-[11px] text-center app-text-dim mt-2.5">
              Generará la aplicación oficial sin marca de agua ni distintivo de navegador.
            </p>
          </div>
        ) : (
          /* Si Chrome aún no ha emitido el prompt o el usuario desea guía directa */
          <div className="space-y-3">
            <div className="rounded-xl app-surface-elevated p-3 border app-border space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-amber-500 dark:text-amber-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Cómo instalar con icono 100% limpio:</span>
              </div>
              <p className="text-xs app-text leading-relaxed">
                1. Toca el menú de Chrome (los <strong className="inline-flex items-center font-bold"><MoreVertical className="h-3 w-3 inline" /> 3 puntos</strong> arriba a la derecha).
              </p>
              <p className="text-xs app-text leading-relaxed">
                2. Elige <strong className="text-amber-500 dark:text-amber-400 font-bold">"Instalar aplicación"</strong> (o <em>"Instalar Un Curso de Milagros"</em>).
              </p>
              <div className="rounded-lg bg-amber-500/10 p-2 text-[11px] text-amber-600 dark:text-amber-300/90 leading-tight">
                ⚠️ <strong>Nota clave:</strong> Selecciona <em>"Instalar aplicación"</em> y NO <em>"Añadir a pantalla de inicio (atajo)"</em>. De este modo Android crea la aplicación nativa (WebAPK) con el icono limpio sin el logotipo de Chrome al costado.
              </div>
            </div>

            <button
              onClick={handleInstallClick}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Probar botón de instalación directa</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
