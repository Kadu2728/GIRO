"use client";

/**
 * Store da contagem em andamento (Camada 1, front-only).
 *
 * Guarda o rascunho de contagem por loja e persiste em localStorage — simulando
 * o comportamento offline-first (a contagem grava local primeiro; §6). Na Camada 2,
 * esta camada é trocada por IndexedDB + fila de sincronização.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface DraftLinha {
  qtdEstoque: number;
  qtdReposta: number;
  fotoUrl: string | null;
  /**
   * O promotor confirmou este SKU nesta visita. É o que distingue "gôndola
   * zerada" (ruptura real, conferido com estoque 0) de "ainda não contei".
   * Sem isso, ruptura seria impossível de registrar.
   */
  conferido: boolean;
}

export interface DraftVisita {
  lojaId: string;
  linhas: Record<string, DraftLinha>; // skuId → linha
  finalizadaEm: string | null;
  /** Espelha visita.sincronizada (§6): finaliza local, sobe depois. */
  sincronizada: boolean;
}

type Estado = Record<string, DraftVisita>; // lojaId → rascunho

const CHAVE = "giro:contagens";

interface CountingContextValue {
  getDraft: (lojaId: string) => DraftVisita | undefined;
  getLinha: (lojaId: string, skuId: string) => DraftLinha;
  setLinha: (lojaId: string, skuId: string, patch: Partial<DraftLinha>) => void;
  /** Conta quantos SKUs já foram conferidos nesta loja. */
  totalConferidos: (lojaId: string) => number;
  finalizar: (lojaId: string) => void;
  reset: (lojaId: string) => void;
  isFinalizada: (lojaId: string) => boolean;
  /** Visitas finalizadas ainda não sincronizadas (fila offline). */
  pendentesSync: number;
  sincronizar: () => void;
}

const CountingContext = createContext<CountingContextValue | null>(null);

const LINHA_VAZIA: DraftLinha = {
  qtdEstoque: 0,
  qtdReposta: 0,
  fotoUrl: null,
  conferido: false,
};

export function CountingProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>({});

  // Hidrata do localStorage no cliente.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHAVE);
      if (raw) setEstado(JSON.parse(raw) as Estado);
    } catch {
      /* ignora storage indisponível */
    }
  }, []);

  // Persiste a cada mudança.
  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado));
    } catch {
      /* ignora */
    }
  }, [estado]);

  const getDraft = useCallback(
    (lojaId: string) => estado[lojaId],
    [estado],
  );

  const getLinha = useCallback(
    (lojaId: string, skuId: string): DraftLinha =>
      estado[lojaId]?.linhas[skuId] ?? LINHA_VAZIA,
    [estado],
  );

  const setLinha = useCallback(
    (lojaId: string, skuId: string, patch: Partial<DraftLinha>) => {
      setEstado((prev) => {
        const draft: DraftVisita = prev[lojaId] ?? {
          lojaId,
          linhas: {},
          finalizadaEm: null,
          sincronizada: false,
        };
        const linhaAtual = draft.linhas[skuId] ?? LINHA_VAZIA;
        // Mexer na quantidade já significa que o promotor conferiu o SKU —
        // inclusive quando o valor é 0 (gôndola vazia = ruptura).
        const tocouQuantidade =
          patch.qtdEstoque !== undefined || patch.qtdReposta !== undefined;
        const conferido =
          patch.conferido ?? (tocouQuantidade ? true : linhaAtual.conferido);
        return {
          ...prev,
          [lojaId]: {
            ...draft,
            linhas: {
              ...draft.linhas,
              [skuId]: { ...linhaAtual, ...patch, conferido },
            },
          },
        };
      });
    },
    [],
  );

  const totalConferidos = useCallback(
    (lojaId: string) =>
      Object.values(estado[lojaId]?.linhas ?? {}).filter((l) => l.conferido)
        .length,
    [estado],
  );

  const finalizar = useCallback((lojaId: string) => {
    setEstado((prev) => {
      const draft = prev[lojaId] ?? {
        lojaId,
        linhas: {},
        finalizadaEm: null,
        sincronizada: false,
      };
      // Grava local e entra na fila; a sincronização acontece depois (§6).
      return {
        ...prev,
        [lojaId]: {
          ...draft,
          finalizadaEm: new Date().toISOString(),
          sincronizada: false,
        },
      };
    });
  }, []);

  const pendentesSync = useMemo(
    () =>
      Object.values(estado).filter((d) => d.finalizadaEm && !d.sincronizada)
        .length,
    [estado],
  );

  /** Simula o envio da fila ao back (Camada 2: POST /visitas/{id}/contagens em batch). */
  const sincronizar = useCallback(() => {
    setEstado((prev) => {
      const next: Estado = {};
      for (const [k, d] of Object.entries(prev)) {
        next[k] = d.finalizadaEm ? { ...d, sincronizada: true } : d;
      }
      return next;
    });
  }, []);

  const reset = useCallback((lojaId: string) => {
    setEstado((prev) => {
      const next = { ...prev };
      delete next[lojaId];
      return next;
    });
  }, []);

  const isFinalizada = useCallback(
    (lojaId: string) => Boolean(estado[lojaId]?.finalizadaEm),
    [estado],
  );

  const value = useMemo<CountingContextValue>(
    () => ({
      getDraft,
      getLinha,
      setLinha,
      totalConferidos,
      finalizar,
      reset,
      isFinalizada,
      pendentesSync,
      sincronizar,
    }),
    [
      getDraft,
      getLinha,
      setLinha,
      totalConferidos,
      finalizar,
      reset,
      isFinalizada,
      pendentesSync,
      sincronizar,
    ],
  );

  return (
    <CountingContext.Provider value={value}>{children}</CountingContext.Provider>
  );
}

export function useCounting(): CountingContextValue {
  const ctx = useContext(CountingContext);
  if (!ctx) throw new Error("useCounting deve estar dentro de <CountingProvider>");
  return ctx;
}
