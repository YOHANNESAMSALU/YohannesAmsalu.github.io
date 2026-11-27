import { ImageResponse } from "next/og";
export const alt = "Yohannes Amsalu — Full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        background: "#0A0A0A",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 90,
        color: "#F5F5F5",
      }}
    >
      <span style={{ fontSize: 25, marginBottom: 35, color: "#DC2626" }}>
        YOHANNES AMSALU / FULL-STACK DEVELOPER
      </span>
      <span style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.1 }}>
        Thoughtful code.
      </span>
      <span style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.1 }}>
        Real-world impact.
      </span>
      <span style={{ fontSize: 24, marginTop: 45 }}>
        Next.js · React · TypeScript · Node.js · MySQL
      </span>
    </div>,
    size,
  );
}
