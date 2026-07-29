"use client";

import Link from "next/link";
import { empresa, promotorLogado, rota } from "@/lib/mock";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DemoNote } from "@/components/demo-note";
import { Building2, LogOut, Mail, Route, WifiOff } from "lucide-react";

export default function PerfilPage() {
  return (
    <div className="space-y-5 px-4 py-5">
      <header className="flex items-center gap-3">
        <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-2 text-xl font-semibold text-primary-foreground">
          {promotorLogado.nome
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div>
          <h1 className="text-xl font-semibold">{promotorLogado.nome}</h1>
          <p className="text-sm capitalize text-muted-foreground">
            {promotorLogado.papel}
          </p>
        </div>
      </header>

      <div className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
        <Info Icon={Mail} label="E-mail" valor={promotorLogado.email} />
        <Separator />
        <Info Icon={Building2} label="Empresa" valor={empresa.nome} />
        <Separator />
        <Info Icon={Route} label="Rota" valor={rota.nome} />
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-dashed bg-muted/40 p-4 text-sm text-muted-foreground">
        <WifiOff className="size-4 shrink-0" />
        Contagens são salvas no dispositivo e sincronizam sozinhas quando há sinal.
      </div>

      <DemoNote />

      <Button asChild variant="outline" className="w-full gap-2 text-ruptura">
        <Link href="/login">
          <LogOut className="size-4" /> Sair
        </Link>
      </Button>
    </div>
  );
}

function Info({
  Icon,
  label,
  valor,
}: {
  Icon: typeof Mail;
  label: string;
  valor: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="size-4 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium">{valor}</p>
      </div>
    </div>
  );
}
