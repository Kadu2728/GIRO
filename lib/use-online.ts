"use client";

import { useEffect, useState } from "react";

/**
 * Estado real de conectividade do dispositivo.
 * Assume online no SSR e no primeiro paint para não piscar "offline".
 */
export function useOnline(): boolean {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  return online;
}
