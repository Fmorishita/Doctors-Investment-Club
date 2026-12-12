import { ImageResponse } from "next/og";

// Vista previa para WhatsApp y redes mientras no exista public/img/og-compartir.jpg
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #133349 0%, #0F2A3D 55%, #0A2232 100%)",
          color: "#F7F7F5",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, border: "2px solid #B8975A", display: "flex" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30 }}>Doctors Investing Club</span>
            <span style={{ fontSize: 18, color: "#B8975A", fontFamily: "sans-serif" }}>by Legacy Capital</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ fontSize: 66, lineHeight: 1.04 }}>Pasaste tu vida cuidando la salud de otros.</span>
          <span style={{ fontSize: 50, color: "#D6BE8E", lineHeight: 1.05 }}>Ahora cuida la de tu patrimonio.</span>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#C9D5DC", fontFamily: "sans-serif" }}>
          Club privado de médicos en Baja California · Generación Fundadora: 30 lugares
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
