import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { RegisterSW } from "@/components/pwa/register-sw";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GIRO — Execução de merchandising",
    template: "%s · GIRO",
  },
  description:
    "Transforme cada contagem de gôndola em decisão: giro calculado, alerta de ruptura e visão consolidada da operação.",
  applicationName: "GIRO",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "GIRO — Execução de merchandising",
    description:
      "Cada contagem de gôndola vira decisão: giro calculado, alerta de ruptura e rota do promotor — offline-first.",
    siteName: "GIRO",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GIRO — Execução de merchandising",
    description:
      "Giro calculado, alerta de ruptura e rota do promotor — PWA offline-first.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "GIRO",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f9d76",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Aplica o tema antes do paint para não piscar claro→escuro. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('giro:tema');var d=s==='dark'||(s===null&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark')}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full bg-background text-foreground">
        {children}
        <RegisterSW />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
