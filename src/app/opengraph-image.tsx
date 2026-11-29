import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "DevArena — Personal Technology Knowledge Hub";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#1A1210",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            color: "#E8A04A",
            fontSize: 28,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
          }}
        >
          Knowledge · Signal · Career
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 84,
              fontWeight: 800,
              color: "#F4EFE6",
              lineHeight: 0.95,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
            }}
          >
            DevArena
          </div>
          <div
            style={{
              fontSize: 32,
              color: "#E8A04A",
              maxWidth: 820,
              lineHeight: 1.25,
            }}
          >
            Your personal technology knowledge hub
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 24,
              color: "rgba(244,239,230,0.7)",
              maxWidth: 900,
              lineHeight: 1.35,
            }}
          >
            Personalized articles, Reddit, YouTube, career advice & tech roadmaps
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
