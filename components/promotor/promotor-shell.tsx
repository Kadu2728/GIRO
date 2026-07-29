"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { SyncIndicator } from "./sync-indicator";
import { ThemeToggle } from "@/components/theme-toggle";
import { MapPin, Route, User } from "lucide-react";

const NAV = [
  { href: "/rota", label: "Rota", Icon: Route },
  { href: "/lojas", label: "Lojas", Icon: MapPin },
  { href: "/perfil", label: "Perfil", Icon: User },
];

/** Casca mobile do app do promotor: barra superior + navegação inferior fixa. */
export function PromotorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-muted/30">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/80 px-4 py-3 backdrop-blur">
        <Link href="/rota">
          <Logo size="sm" />
        </Link>
        <span className="flex items-center gap-1">
          <SyncIndicator />
          <ThemeToggle />
        </span>
      </header>

      <main className="flex-1 pb-20">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md items-center justify-around border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        {NAV.map(({ href, label, Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className={cn("size-5", active && "stroke-[2.5]")} />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
