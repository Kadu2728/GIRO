"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { empresa, promotorLogado, supervisorLogado } from "@/lib/mock";
import { ArrowRight, LayoutDashboard, Smartphone } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(promotorLogado.email);
  const [senha, setSenha] = useState("demo1234");
  const [carregando, setCarregando] = useState<string | null>(null);

  function entrar(destino: string, quem: string) {
    setCarregando(quem);
    // Camada 1: mock. Camada 2 troca por POST /auth/login (JWT).
    setTimeout(() => router.push(destino), 350);
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5">
      {/* Fundo de marca */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-primary/10 via-background to-background" />
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 size-72 -translate-x-1/2 rounded-full bg-brand/20 blur-3xl" />
      <ThemeToggle className="absolute right-4 top-4" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <p className="mt-3 text-sm text-muted-foreground">
            Cada contagem vira decisão. Giro, ruptura e rota — na palma da mão.
          </p>
          <span className="mt-3 rounded-full border bg-card px-2.5 py-1 text-xs text-muted-foreground">
            Ambiente de demonstração ·{" "}
            <strong className="font-semibold text-primary">{empresa.nome}</strong>
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            entrar("/rota", "form");
          }}
          className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="senha">Senha</Label>
            <Input
              id="senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full gap-2" disabled={carregando !== null}>
            Entrar <ArrowRight className="size-4" />
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          acesso rápido (demo)
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => entrar("/rota", "promotor")}
            disabled={carregando !== null}
            className="flex flex-col items-start gap-2 rounded-2xl border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md active:scale-[0.98]"
          >
            <Smartphone className="size-5 text-primary" />
            <div>
              <p className="text-sm font-medium">Promotor</p>
              <p className="text-xs text-muted-foreground">{promotorLogado.nome}</p>
            </div>
          </button>
          <button
            onClick={() => entrar("/supervisor/dashboard", "supervisor")}
            disabled={carregando !== null}
            className="flex flex-col items-start gap-2 rounded-2xl border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md active:scale-[0.98]"
          >
            <LayoutDashboard className="size-5 text-primary" />
            <div>
              <p className="text-sm font-medium">Supervisor</p>
              <p className="text-xs text-muted-foreground">{supervisorLogado.nome}</p>
            </div>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
