import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const CollapseMark: React.FC<{ size?: number; animate?: boolean }> = ({
  size = 64,
  animate = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = animate
    ? spring({ frame, fps, config: { damping: 16, stiffness: 120 } })
    : 1;
  const topY = interpolate(p, [0, 1], [-10, 0]);
  const botY = interpolate(p, [0, 1], [10, 0]);
  const coreScale = interpolate(p, [0, 1], [0.2, 1]);

  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
      <path
        d="M23 6H8V26H23"
        stroke="#FAFAFA"
        strokeWidth="2.25"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <g transform={`translate(0, ${topY})`}>
        <path
          d="M12.5 10.5L16.5 14L20.5 10.5"
          stroke="#A1A1AA"
          strokeWidth="1.75"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </g>
      <g transform={`translate(0, ${botY})`}>
        <path
          d="M12.5 21.5L16.5 18L20.5 21.5"
          stroke="#A1A1AA"
          strokeWidth="1.75"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </g>
      <rect
        x={16.5 - 1.75 * coreScale}
        y={16 - 1.25 * coreScale}
        width={3.5 * coreScale}
        height={2.5 * coreScale}
        fill="#FAFAFA"
      />
    </svg>
  );
};
