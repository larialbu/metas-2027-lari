import { ImageResponse } from "next/og";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> }
) {
  const { size: rawSize } = await params;
  const dimension = rawSize === "512" ? 512 : 192;
  const borderWidth = dimension === 512 ? 20 : 8;
  const radius = dimension === 512 ? 128 : 48;
  const fontSize = dimension === 512 ? 200 : 76;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#141923",
          borderRadius: radius,
          border: `${borderWidth}px solid #2455ff`,
          color: "#ffffff",
          fontSize,
          fontWeight: 700,
          fontFamily: "monospace",
        }}
      >
        LA
      </div>
    ),
    { width: dimension, height: dimension }
  );
}
