import React from 'react';
import { X, Download, Share, PlusSquare, CheckCircle, Sparkles, WifiOff } from 'lucide-react';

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
  if (!isOpen) return null;

  const handleInstallClick = async () => {
    const success = await onInstall();
    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-500/30 app-surface p-6 shadow-2xl app-text transition-colors">
        {/* Glow de fondo */}
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />

        {/* Botón cerrar */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full app-surface-elevated app-text-muted hover:app-text transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header con icono de la app */}
        <div className="flex items-center gap-3.5 mb-5">
          <img
            src="/icon.svg"
            alt="UCDM Icon"
            className="h-14 w-14 rounded-2xl shadow-lg border border-amber-500/30 p-1 app-bg"
          />
          <div>
            <h3 className="font-display text-lg font-bold app-text">Instalar App</h3>
            <p className="text-xs text-amber-500 font-semibold tracking-wide">UN CURSO DE MILAGROS</p>
          </div>
        </div>

        {/* Ventajas destacadas */}
        <div className="space-y-2.5 mb-6 rounded-2xl app-surface-elevated p-4 border app-border">
          <div className="flex items-center gap-2.5 text-xs app-text">
            <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>Experiencia de app nativa sin barras del navegador</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs app-text">
            <WifiOff className="h-4 w-4 text-amber-500 shrink-0" />
            <span>Lectura completa sin conexión a internet</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs app-text">
            <Sparkles className="h-4 w-4 text-sky-500 shrink-0" />
            <span>Carga ultrarrápida y lección del día en tu inicio</span>
          </div>
        </div>

        {/* Contenido condicional según plataforma */}
        {isInstalled ? (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-center">
            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-300">¡La aplicación ya está instalada!</p>
            <p className="text-xs app-text-muted mt-1">
              Puedes abrirla desde el icono en tu pantalla de inicio o menú de aplicaciones.
            </p>
            <button
              onClick={onClose}
              className="mt-4 w-full rounded-xl app-surface-elevated py-2.5 text-xs font-semibold app-text hover:app-surface"
            >
              Cerrar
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
                Toca el botón <strong className="text-amber-500 inline-flex items-center gap-1 mx-1"><Share className="h-3 w-3" /> Compartir</strong> en la barra inferior de Safari.
              </li>
              <li>
                Desplázate hacia abajo y selecciona <strong className="text-amber-500 inline-flex items-center gap-1 mx-1"><PlusSquare className="h-3 w-3" /> Añadir a la pantalla de inicio</strong>.
              </li>
              <li>
                Pulsa <strong className="app-text font-bold">Añadir</strong> en la esquina superior derecha.
              </li>
            </ol>
            <button
              onClick={onClose}
              className="mt-2 w-full rounded-xl bg-amber-500 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 transition"
            >
              Entendido
            </button>
          </div>
        ) : (
          /* Android / Chrome / Edge / Desktop */
          <div>
            <button
              onClick={handleInstallClick}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 active:scale-95 transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Instalar ahora en este dispositivo</span>
            </button>
            <p className="text-[11px] text-center app-text-dim mt-2.5">
              Se creará un acceso directo nativo y seguro sin ocupar espacio de almacenamiento excesivo.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
