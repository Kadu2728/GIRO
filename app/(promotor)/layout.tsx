import { CountingProvider } from "@/components/promotor/counting-store";
import { PromotorShell } from "@/components/promotor/promotor-shell";

export default function PromotorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CountingProvider>
      <PromotorShell>{children}</PromotorShell>
    </CountingProvider>
  );
}
