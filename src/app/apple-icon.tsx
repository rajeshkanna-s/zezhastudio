import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#b5330d",
          borderRadius: 42,
          color: "#fffcf6",
          fontFamily: "Georgia, serif",
          fontSize: 122,
          fontWeight: 700,
          fontStyle: "italic",
        }}
      >
        z
      </div>
    ),
    { ...size }
  );
}
