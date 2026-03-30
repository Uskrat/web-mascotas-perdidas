import { useEffect } from 'react';

export function useAutoRefresh(callback) {
  useEffect(() => {
    const handleVisibilityChange = () => {
      // 'visible' significa que el usuario regresó a la pestaña
      if (document.visibilityState === 'visible') {
        callback();
      }
    };

    // Escuchar cuando el usuario cambia de pestaña en el navegador
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Escuchar cuando la ventana recupera el foco (opcional pero muy útil)
    window.addEventListener('focus', callback);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', callback);
    };
  }, [callback]);
}