import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export const LatticeBg: React.FC<{ speedBoost?: number }> = ({ speedBoost = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = (frame / fps) * speedBoost;
  const cx = width * 0.5;
  const cy = height * 0.45;
  const phase = (t * 0.08) % 1;
  const maxR = Math.hypot(width, height) * 0.52;

  const cols = Math.ceil(width / 56);
  const rows = Math.ceil(height / 56);
  const dots: React.ReactNode[] = [];
  for (let ix = 0; ix <= cols; ix++) {
    for (let iy = 0; iy <= rows; iy++) {
      const x = ix * 56 + 28;
      const y = iy * 56 + 28;
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const pull = 18 * Math.exp(-d / 320);
      const px = x - (dx / d) * pull;
      const py = y - (dy / d) * pull;
      const ring = 340 + 45 * Math.sin(phase * Math.PI * 2);
      const alpha = (0.06 + 0.18 * Math.exp(-Math.pow((d - ring) / 180, 2))) * Math.max(0, 1 - d / 1600);
      if (alpha > 0.015) {
        dots.push(
          <circle key={`${ix}-${iy}`} cx={px} cy={py} r={1.4} fill={`rgba(250,250,250,${alpha.toFixed(3)})`} />
        );
      }
    }
  }

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#09090B" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(100% 60% at 50% 0%, #151519 0%, #09090B 65%)",
        }}
      />
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {dots}
        {[0, 1, 2, 3].map((i) => {
          const p = (phase + i / 4) % 1;
          const h = maxR * Math.pow(1 - p, 1.55) + 12;
          const alpha = Math.sin(Math.PI * p) * 0.16;
          return (
            <rect
              key={i}
              x={cx - h * 1.35}
              y={cy - h * 0.82}
              width={h * 2.7}
              height={h * 1.64}
              rx={8}
              fill="none"
              stroke={`rgba(250,250,250,${alpha.toFixed(3)})`}
              strokeWidth={1.25}
            />
          );
        })}
      </svg>
    </div>
  );
};
