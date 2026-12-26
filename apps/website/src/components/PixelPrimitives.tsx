import React from "react";

interface PixelSkylineProps {
  readonly fill: string;
  readonly flip?: boolean;
}

const SKYLINE_HEIGHTS = [
  16, 32, 24, 8, 40, 40, 16, 0, 24, 48, 32, 16, 8, 24, 32, 16, 40, 24, 8, 16, 48, 48, 24, 8, 32,
  16, 0, 24, 40, 32, 16, 8, 24, 48, 24, 16, 32, 40, 8, 16, 24, 32, 48, 16, 8, 24, 32, 40, 16, 8,
  24, 48, 32, 16, 8, 24, 40, 24, 16, 32,
];

/**
 * 8px-column irregular pixel skyline divider between contrasting section backgrounds.
 */
export function PixelSkyline({ fill, flip = false }: PixelSkylineProps) {
  const colW = 8;
  const maxH = 48;
  const totalW = SKYLINE_HEIGHTS.length * colW;

  return (
    <div
      className={`pixel-skyline ${flip ? "flip" : ""}`}
      aria-hidden="true"
      style={{ lineHeight: 0 }}
    >
      <svg
        viewBox={`0 0 ${totalW} ${maxH}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        style={{ width: "100%", height: "48px", display: "block" }}
      >
        {SKYLINE_HEIGHTS.map((h, idx) =>
          h > 0 ? (
            <rect
              key={idx}
              x={idx * colW}
              y={flip ? 0 : maxH - h}
              width={colW}
              height={h}
              fill={fill}
            />
          ) : null,
        )}
      </svg>
    </div>
  );
}

/**
 * Custom square-grid pixel icons (zero rounded corners, zero outline icon libraries).
 */
export function PixelIcon({
  name,
  size = 24,
  color = "#141414",
}: {
  readonly name:
    | "arrow-right"
    | "arrow-up"
    | "plus"
    | "close"
    | "check"
    | "sparkle"
    | "heart"
    | "menu";
  readonly size?: number;
  readonly color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      {name === "arrow-right" && (
        <path
          fill={color}
          d="M2 7h9v2H2V7zm7-3h2v2H9V4zm2 2h2v2h-2V6zm0 2h2v2h-2V8zm-2 2h2v2H9v-2z"
        />
      )}
      {name === "arrow-up" && (
        <path
          fill={color}
          d="M7 3h2v10H7V3zM5 5h2v2H5V5zm4 0h2v2H9V5zM3 7h2v2H3V7zm8 0h2v2h-2V7z"
        />
      )}
      {name === "plus" && <path fill={color} d="M7 2h2v5h5v2H9v5H7V9H2V7h5V2z" />}
      {name === "close" && (
        <path
          fill={color}
          d="M3 3h2v2H3V3zm2 2h2v2H5V5zm2 2h2v2H7V7zm2-2h2v2H9V5zm2-2h2v2h-2V3zm-6 6h2v2H5V9zm-2 2h2v2H3v-2zm6-2h2v2H9V9zm2 2h2v2h-2v-2z"
        />
      )}
      {name === "check" && (
        <path
          fill={color}
          d="M12 3h2v2h-2V3zm-2 2h2v2h-2V5zM8 7h2v2H8V7zM6 9h2v2H6V9zM4 9h2v2H4V9zM2 7h2v2H2V7z"
        />
      )}
      {name === "sparkle" && (
        <path
          fill={color}
          d="M7 1h2v4H7V1zm0 10h2v4H7v-4zM1 7h4v2H1V7zm10 0h4v2h-4V7zM5 5h2v2H5V5zm4 0h2v2H9V5zM5 9h2v2H5V9zm4 0h2v2H9V9z"
        />
      )}
      {name === "heart" && (
        <path
          fill={color}
          d="M3 3h3v1H3V3zm7 0h3v1h-3V3zM2 4h5v2H2V4zm7 0h5v2H9V4zM2 6h12v2H2V6zm1 2h10v2H3V8zm2 2h6v2H5v-2zm2 2h2v2H7v-2z"
        />
      )}
      {name === "menu" && (
        <path fill={color} d="M2 3h12v2H2V3zm0 4h12v2H2V7zm0 4h12v2H2v-2z" />
      )}
    </svg>
  );
}

/**
 * Pixel cloud decoration matching dinolab's layered #FFFFFF / #E6E6EE / #D2D2DA clouds.
 */
export function PixelCloud({ width = 180 }: { readonly width?: number }) {
  return (
    <svg
      width={width}
      viewBox="0 0 24 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <rect x="6" y="1" width="7" height="1" fill="#D2D2DA" />
      <rect x="4" y="2" width="11" height="1" fill="#FFFFFF" />
      <rect x="2" y="3" width="17" height="2" fill="#FFFFFF" />
      <rect x="1" y="5" width="21" height="2" fill="#FFFFFF" />
      <rect x="2" y="7" width="19" height="1" fill="#E6E6EE" />
      <rect x="3" y="8" width="17" height="1" fill="#D2D2DA" />
    </svg>
  );
}

/**
 * Operating-system window container with 2px border, 8px hard shadow, and 3 window buttons.
 */
export function OsWindow({
  title,
  variant = "pink",
  children,
  className = "",
}: {
  readonly title: string;
  readonly variant?: "pink" | "dark";
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={`os-window ${className}`}>
      <div className={`os-titlebar ${variant}`}>
        <div className="os-title-left">
          <span className="os-title-square" aria-hidden="true" />
          <span className="os-title-text">{title}</span>
        </div>
        <div className="os-win-btns" aria-hidden="true">
          <span className="os-win-btn">_</span>
          <span className="os-win-btn">□</span>
          <span className="os-win-btn">×</span>
        </div>
      </div>
      <div className="os-body">{children}</div>
    </div>
  );
}

/**
 * 10-block pixel stat meter (square 13x13 cells, 2px gap).
 */
export function PixelMeter({
  label,
  value,
  max = 10,
  color = "pink",
}: {
  readonly label: string;
  readonly value: number;
  readonly max?: number;
  readonly color?: "pink" | "green";
}) {
  return (
    <div className="meter-row">
      <span className="meter-label">{label}</span>
      <div className="meter-cells" aria-label={`${label}: ${value} of ${max}`}>
        {Array.from({ length: max }).map((_, i) => (
          <span
            key={i}
            className={`meter-cell ${i < value ? `filled ${color}` : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
