"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Sku } from "@/lib/types";
import { Barcode, ScanLine } from "lucide-react";

/**
 * Leitura de código de barras (Camada 1: simulada).
 * Na integração, o visor vira o stream da câmera com @zxing/browser;
 * o contrato de saída (um `Sku`) não muda.
 */
export function ScanDialog({
  open,
  onOpenChange,
  skus,
  onDetect,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  skus: Sku[];
  onDetect: (sku: Sku) => void;
}) {
  const [codigo, setCodigo] = useState("");
  const [lendo, setLendo] = useState(false);

  useEffect(() => {
    if (!open) {
      setCodigo("");
      setLendo(false);
      return;
    }
    // Simula o tempo de foco da câmera até "reconhecer" um código.
    setLendo(true);
    const t = setTimeout(() => {
      const alvo = skus[Math.floor(Math.random() * skus.length)];
      if (alvo) {
        setLendo(false);
        onDetect(alvo);
        onOpenChange(false);
      }
    }, 1600);
    return () => clearTimeout(t);
  }, [open, skus, onDetect, onOpenChange]);

  function buscarManual() {
    const alvo = skus.find((s) => s.codigo === codigo.trim());
    if (alvo) {
      onDetect(alvo);
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Barcode className="size-4" /> Ler código de barras
          </DialogTitle>
          <DialogDescription>
            Aponte a câmera para o código do produto na gôndola.
          </DialogDescription>
        </DialogHeader>

        {/* Visor simulado */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-900">
          <div className="absolute inset-6 rounded-lg border-2 border-white/70" />
          {lendo && (
            <motion.div
              className="absolute inset-x-6 h-0.5 bg-primary shadow-[0_0_12px_2px] shadow-primary"
              initial={{ top: "12%" }}
              animate={{ top: ["12%", "82%", "12%"] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 text-xs text-white/80">
            <ScanLine className="size-3.5" />
            {lendo ? "Procurando código…" : "Câmera simulada (demo)"}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && buscarManual()}
            placeholder="Ou digite o código"
            inputMode="numeric"
            className="font-mono"
          />
          <Button variant="outline" onClick={buscarManual}>
            Buscar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
