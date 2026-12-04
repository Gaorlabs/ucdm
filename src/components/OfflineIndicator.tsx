import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <aside
      role="status"
      aria-label="Estado de conexión sin internet"
      className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 flex items-center justify-between sm:justify-start gap-2.5 rounded-2xl border border-amber-500/40 app-surface/95 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-200 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
        </span>
        <WifiOff className="h-4 w-4 text-amber-500" />
        <span className="font-medium">Modo Sin Conexión — Leyendo desde la memoria local</span>
      </div>
    </aside>
  );
};
