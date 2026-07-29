/** Formatação PT-BR compartilhada. */

export function formatarData(iso: string | null, opts?: Intl.DateTimeFormatOptions): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR", opts ?? {
    day: "2-digit",
    month: "short",
  });
}

export function formatarDataHora(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "há 3 dias", "hoje", "ontem" a partir de um ISO. */
export function tempoRelativo(iso: string | null, base = new Date()): string {
  if (!iso) return "sem visita";
  const dias = Math.floor((base.getTime() - new Date(iso).getTime()) / 86_400_000);
  if (dias <= 0) return "hoje";
  if (dias === 1) return "ontem";
  return `há ${dias} dias`;
}

export function formatarNumero(n: number | null, casas = 0): string {
  if (n === null || Number.isNaN(n)) return "—";
  return n.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

export function formatarPercent(fracao: number): string {
  return `${Math.round(fracao * 100)}%`;
}

/** Rótulo curto de dias restantes de estoque. */
export function formatarDiasRestantes(dias: number | null): string {
  if (dias === null) return "sem base";
  if (dias < 1) return "< 1 dia";
  return `${Math.round(dias)} ${Math.round(dias) === 1 ? "dia" : "dias"}`;
}
