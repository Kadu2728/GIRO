"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { empresa, supervisorLogado } from "@/lib/mock";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoNote } from "@/components/demo-note";
import { LayoutDashboard, LogOut, Store } from "lucide-react";

const NAV = [
  { href: "/supervisor/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/supervisor/lojas", label: "Lojas", Icon: Store },
];

/** Casca desktop do painel do supervisor: sidebar fixa + área de conteúdo. */
export function SupervisorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh bg-muted/30">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-background px-4 py-5 md:flex">
        <Link href="/supervisor/dashboard" className="px-2">
          <Logo />
        </Link>

        <nav className="mt-8 space-y-1">
          {NAV.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <DemoNote />
          <div className="flex items-center gap-2 rounded-xl border bg-card p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {supervisorLogado.nome}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {empresa.nome}
              </p>
            </div>
            <ThemeToggle />
          </div>
          <Link
            href="/login"
            className="flex items-center gap-2 px-3 text-sm text-muted-foreground hover:text-ruptura"
          >
            <LogOut className="size-4" /> Sair
          </Link>
        </div>
      </aside>

      {/* Topbar (mobile) */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/80 px-4 py-3 backdrop-blur md:hidden">
          <Logo size="sm" />
          <span className="flex items-center gap-1">
            <ThemeToggle />
            <Link href="/login" className="text-sm text-muted-foreground">
              Sair
            </Link>
          </span>
        </header>
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}
