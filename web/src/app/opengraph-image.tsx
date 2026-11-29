import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name} | ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#0a0a0b",
        color: "#f6f3ee",
      }}
    >
      <div style={{ fontSize: 28, letterSpacing: 4, opacity: 0.6 }}>
        {profile.heroRoleLine}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 112, lineHeight: 1.05 }}>{profile.name}</div>
        <div style={{ fontSize: 40, marginTop: 24, opacity: 0.75 }}>{profile.role}</div>
      </div>
      <div style={{ fontSize: 26, opacity: 0.6 }}>{profile.location}</div>
    </div>,
    size,
  );
}
