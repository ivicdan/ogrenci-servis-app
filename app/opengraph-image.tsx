import { ImageResponse } from "next/og";

export const alt = "Online Öğrenci Servisi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: "linear-gradient(135deg, #2563eb 0%, #4338ca 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            background: "rgba(255,255,255,0.12)",
            borderRadius: 999,
            padding: "10px 28px",
            marginBottom: 32,
            fontSize: 28,
            fontWeight: 600,
          }}
        >
          Online Öğrenci Servisi
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 800, textAlign: "center" }}>
          Servisi Dijital Yönetin
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#dbeafe", marginTop: 20 }}>
          Firma · Şoför · Veli panelleri — gerçek zamanlı takip
        </div>
      </div>
    ),
    { ...size }
  );
}
