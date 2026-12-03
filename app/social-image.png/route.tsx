import { ImageResponse } from "next/og";

// A route of its own, not the `opengraph-image` file convention: that would
// replace the avatar a shared profile link shows.
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 96px",
        background: "linear-gradient(135deg, #0f241b, #090c10 55%)",
        color: "#edf1f5",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <svg width="88" height="88" viewBox="0 0 32 32" fill="none">
          <circle cx="14" cy="14" r="9.5" stroke="#edf1f5" strokeWidth="2.25" />
          <path
            d="M20.7 20.7 27 27M14 14h7"
            stroke="#edf1f5"
            strokeWidth="2.25"
            strokeLinecap="round"
          />
          <path
            d="M9.5 17v-2.5M14 17v-5M18.5 17V9"
            stroke="#3ddc84"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <div style={{ display: "flex", fontSize: 48 }}>
          Git<span style={{ color: "#3ddc84" }}>Scope</span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 56,
          fontSize: 72,
          lineHeight: 1.15,
          letterSpacing: -2,
        }}
      >
        <span>Understand any GitHub profile</span>
        <span style={{ color: "#3ddc84" }}>at a glance.</span>
      </div>
      <div style={{ marginTop: 40, fontSize: 30, color: "#9fa9b4" }}>
        Repositories, languages and activity from public GitHub data
      </div>
    </div>,
    { width: 1200, height: 630 }
  );
}
