import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0F3D2E",
          borderRadius: "42px",
        }}
      >
        <svg width="136" height="136" viewBox="0 0 40 40" fill="none">
          <rect
            x="2"
            y="2"
            width="36"
            height="36"
            rx="11"
            fill="#0F3D2E"
            stroke="#D4A338"
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />
          <path
            d="M20 11.5 C16.8 8.2 13.2 9.4 14.2 12.2 C14.9 14 18 13.4 20 12.6 C22 13.4 25.1 14 25.8 12.2 C26.8 9.4 23.2 8.2 20 11.5 Z"
            fill="#D4A338"
          />
          <path
            d="M12.5 30 L20 12.5 L27.5 30"
            stroke="#FBF7F0"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="14.5" y="22.2" width="11" height="3.2" rx="1.6" fill="#B52B27" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
