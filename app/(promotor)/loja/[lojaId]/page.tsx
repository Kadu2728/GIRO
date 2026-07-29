"use client";

import { useCallback, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { getLinhasContagem, getLoja, getRede } from "@/lib/mock";
import { useCounting } from "@/components/promotor/counting-store";
import { SkuCountCard } from "@/components/promotor/sku-count-card";
import { ScanDialog } from "@/components/promotor/scan-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { estadoRuptura } from "@/lib/giro";
import { cn } from "@/lib/utils";
import type { Sku } from "@/lib/types";
import { ArrowLeft, Barcode, Check, MapPin, Search } from "lucide-react";
import { toast } from "sonner";

type Filtro = "todos" | "pendentes" | "criticos";

const FILTROS: { id: Filtro; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "pendentes", label: "Pendentes" },
  { id: "criticos", label: "Críticos" },
];

export default function ContagemPage() {
  const { lojaId } = useParams<{ lojaId: string }>();
  const router = useRouter();
  const { getLinha, setLinha, totalConferidos, finalizar } = useCounting();

  const loja = getLoja(lojaId);
  const rede = loja ? getRede(loja.redeId) : undefined;
  const linhas = useMemo(() => getLinhasContagem(lojaId), [lojaId]);

  const [presenca, setPresenca] = useState(false);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [destaque, setDestaque] = useState<string | null>(null);
  const [scanAberto, setScanAberto] = useState(false);

  const focarSku = useCallback((sku: Sku) => {
    setBusca("");
    setFiltro("todos");
    setDestaque(sku.id);
    toast.success(`Código lido: ${sku.nome}`);
    setTimeout(() => {
      document
        .getElementById(`sku-${sku.id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  }, []);

  if (!loja || !rede) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        Loja não encontrada.{" "}
        <Link href="/rota" className="text-primary underline">
          Voltar à rota
        </Link>
      </div>
    );
  }

  const conferidos = totalConferidos(lojaId);
  const progresso = linhas.length ? (conferidos / linhas.length) * 100 : 0;

  const visiveis = linhas.filter((l) => {
    const texto =
      l.sku.nome.toLowerCase().includes(busca.toLowerCase()) ||
      l.sku.codigo.includes(busca);
    if (!texto) return false;
    if (filtro === "pendentes") return !getLinha(lojaId, l.sku.id).conferido;
    if (filtro === "criticos")
      return l.giroAnterior ? estadoRuptura(l.giroAnterior) !== "ok" : false;
    return true;
  });

  function finalizarVisita() {
    if (conferidos === 0) {
      toast.error("Confira ao menos um SKU antes de finalizar.");
      return;
    }
    finalizar(lojaId);
    toast.success("Visita finalizada — na fila de sincronização");
    router.push(`/loja/${lojaId}/resultado`);
  }

  return (
    <div className="pb-4">
      {/* Cabeçalho da loja */}
      <div className="sticky top-[57px] z-10 space-y-3 border-b bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push("/rota")}
            className="grid size-8 place-items-center rounded-lg hover:bg-muted"
            aria-label="Voltar"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-semibold leading-tight">{loja.nome}</h1>
            <p className="truncate text-xs text-muted-foreground">{rede.nome}</p>
          </div>
        </div>

        {!presenca ? (
          <Button onClick={() => setPresenca(true)} className="w-full gap-2">
            <MapPin className="size-4" />
            Confirmar presença na loja
          </Button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-ok-foreground">
                <Check className="size-3.5" /> Presença confirmada
              </span>
              <span className="tabular-nums text-muted-foreground">
                {conferidos}/{linhas.length} conferidos
              </span>
            </div>
            <Progress value={progresso} className="h-1.5" />
          </div>
        )}
      </div>

      {presenca && (
        <>
          {/* Busca + scan */}
          <div className="flex items-center gap-2 px-4 py-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar SKU ou código"
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setScanAberto(true)}
              className="gap-2"
              aria-label="Ler código de barras"
            >
              <Barcode className="size-4" />
              Scan
            </Button>
          </div>

          {/* Filtros */}
          <div className="flex items-center gap-2 px-4 pb-3">
            {FILTROS.map((f) => {
              const ativo = filtro === f.id;
              const qtd =
                f.id === "pendentes"
                  ? linhas.length - conferidos
                  : f.id === "criticos"
                    ? linhas.filter(
                        (l) =>
                          l.giroAnterior &&
                          estadoRuptura(l.giroAnterior) !== "ok",
                      ).length
                    : linhas.length;
              return (
                <button
                  key={f.id}
                  onClick={() => setFiltro(f.id)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                    ativo
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent",
                  )}
                >
                  {f.label} ({qtd})
                </button>
              );
            })}
          </div>

          {/* Lista de SKUs */}
          <div className="space-y-3 px-4">
            <AnimatePresence initial={false}>
              {visiveis.map((l) => {
                const d = getLinha(lojaId, l.sku.id);
                return (
                  <motion.div
                    key={l.sku.id}
                    id={`sku-${l.sku.id}`}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                  >
                    <SkuCountCard
                      sku={l.sku}
                      giroAnterior={l.giroAnterior}
                      value={d}
                      destacado={destaque === l.sku.id}
                      onChange={(patch) => setLinha(lojaId, l.sku.id, patch)}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {visiveis.length === 0 && (
              <div className="rounded-2xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                {filtro === "pendentes"
                  ? "Tudo conferido nesta loja. 🎉"
                  : "Nenhum SKU encontrado."}
              </div>
            )}
          </div>

          {/* Finalizar */}
          <div className="sticky bottom-20 z-10 mt-4 px-4">
            <Button
              onClick={finalizarVisita}
              size="lg"
              className="w-full gap-2 shadow-lg"
              disabled={conferidos === 0}
            >
              <Check className="size-4" />
              Finalizar visita ({conferidos} conferidos)
            </Button>
          </div>

          <ScanDialog
            open={scanAberto}
            onOpenChange={setScanAberto}
            skus={linhas.map((l) => l.sku)}
            onDetect={focarSku}
          />
        </>
      )}
    </div>
  );
}
