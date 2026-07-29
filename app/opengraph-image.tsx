import { ImageResponse } from "next/og";

/** Card de preview do link (LinkedIn, WhatsApp, X…). */
export const runtime = "edge";
export const alt = "GIRO — cada contagem de gôndola vira decisão";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #05261d 0%, #0b3b2d 55%, #0f9d76 100%)",
          padding: 72,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Marca */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              background: "linear-gradient(135deg, #12b886, #0ca678)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
            }}
          >
            ↻
          </div>
          <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>
            GIRO
          </div>
        </div>

        {/* Chamada */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 62,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              maxWidth: 900,
            }}
          >
            Cada contagem de gôndola vira decisão.
          </div>
          <div style={{ fontSize: 30, color: "rgba(255,255,255,0.75)", maxWidth: 880 }}>
            Giro calculado, alerta de ruptura e rota do promotor — offline-first.
          </div>
        </div>

        {/* Stack */}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {["Next.js 15", "React 19", "TypeScript", "Tailwind v4", "PWA"].map(
            (t) => (
              <div
                key={t}
                style={{
                  fontSize: 22,
                  padding: "10px 20px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              >
                {t}
              </div>
            ),
          )}
        </div>
      </div>
    ),
    size,
  );
}
