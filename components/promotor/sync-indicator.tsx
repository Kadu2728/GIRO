"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCounting } from "./counting-store";
import { useOnline } from "@/lib/use-online";
import { cn } from "@/lib/utils";
import { CloudOff, RefreshCw, Wifi } from "lucide-react";
import { toast } from "sonner";

/**
 * Estado de sincronização (§6): grava local primeiro, sobe quando há sinal.
 * Ao voltar a conexão, tenta esvaziar a fila automaticamente.
 */
export function SyncIndicator() {
  const online = useOnline();
  const { pendentesSync, sincronizar } = useCounting();
  const eraOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      eraOffline.current = true;
      return;
    }
    // Voltou o sinal (ou já estava online) e há fila → sincroniza.
    if (pendentesSync > 0) {
      const t = setTimeout(() => {
        sincronizar();
        toast.success(
          `${pendentesSync} ${pendentesSync === 1 ? "visita sincronizada" : "visitas sincronizadas"}`,
        );
      }, 1200);
      return () => clearTimeout(t);
    }
    eraOffline.current = false;
  }, [online, pendentesSync, sincronizar]);

  const sincronizando = online && pendentesSync > 0;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={!online ? "off" : sincronizando ? "sync" : "on"}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 4 }}
        transition={{ duration: 0.15 }}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium",
          !online && "bg-risco/15 text-risco-foreground",
          sincronizando && "bg-primary/10 text-primary",
          online && !sincronizando && "text-muted-foreground",
        )}
      >
        {!online ? (
          <>
            <CloudOff className="size-3.5" />
            Offline
            {pendentesSync > 0 && (
              <span className="rounded-full bg-risco/25 px-1.5 tabular-nums">
                {pendentesSync}
              </span>
            )}
          </>
        ) : sincronizando ? (
          <>
            <RefreshCw className="size-3.5 animate-spin" />
            Sincronizando
          </>
        ) : (
          <>
            <Wifi className="size-3.5 text-ok" />
            Online
          </>
        )}
      </motion.span>
    </AnimatePresence>
  );
}
