"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const CHAVE = "giro:tema";

/**
 * Alterna claro/escuro aplicando a classe `dark` na raiz.
 * Sem dependência extra — o tema já é todo em CSS variables.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [escuro, setEscuro] = useState(false);
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    const salvo = localStorage.getItem(CHAVE);
    const prefere =
      salvo === "dark" ||
      (salvo === null &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    setEscuro(prefere);
    setMontado(true);
  }, []);

  useEffect(() => {
    if (!montado) return;
    document.documentElement.classList.toggle("dark", escuro);
    localStorage.setItem(CHAVE, escuro ? "dark" : "light");
  }, [escuro, montado]);

  return (
    <button
      type="button"
      onClick={() => setEscuro((v) => !v)}
      aria-label={escuro ? "Usar tema claro" : "Usar tema escuro"}
      className={cn(
        "grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      {escuro ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
