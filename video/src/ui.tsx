import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { body, C, display } from "./theme";

export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  // base unit: 1 = 1px on a 1920-wide landscape / 1080-wide portrait frame
  const u = portrait ? width / 1080 : width / 1920;
  return { portrait, u, width, height };
};

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const fade = (frame: number, from: number, dur = 15) =>
  interpolate(frame, [from, from + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const Scene: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: body, backgroundImage: `radial-gradient(circle at 20% 10%, ${C.violet}22, transparent 45%), radial-gradient(circle at 85% 90%, ${C.gain}14, transparent 45%)` }}>
    {children}
  </AbsoluteFill>
);

export const StepTitle: React.FC<{ n: string; title: string; sub: string }> = ({ n, title, sub }) => {
  const frame = useCurrentFrame();
  const { u, portrait } = useLayout();
  return (
    <div style={{ opacity: fade(frame, 0), translate: `0px ${interpolate(fade(frame, 0, 20), [0, 1], [30 * u, 0])}px`, textAlign: portrait ? "center" : "left" }}>
      <div style={{ fontFamily: display, fontSize: 40 * u, color: C.gain, fontWeight: 700, letterSpacing: 2 * u }}>{n}</div>
      <div style={{ fontFamily: display, fontSize: (portrait ? 96 : 92) * u, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
      <div style={{ fontSize: 44 * u, color: C.muted, marginTop: 16 * u, lineHeight: 1.3 }}>{sub}</div>
    </div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  const { u } = useLayout();
  return <div style={{ backgroundColor: C.surface, border: `${2 * u}px solid ${C.border}`, borderRadius: 32 * u, padding: 40 * u, ...style }}>{children}</div>;
};

export const LogoMark: React.FC<{ size: number; draw?: number; candle?: number }> = ({ size, draw = 1, candle = 1 }) => (
  <svg viewBox="0 0 64 64" width={size} height={size}>
    <path d="M32 5.5 52.5 12a3.5 3.5 0 0 1 2.5 3.3V30c0 13.2-9.6 23.3-23 28.5C18.6 53.3 9 43.2 9 30V15.3A3.5 3.5 0 0 1 11.5 12Z"
      fill={C.surface} fillOpacity={draw} stroke={C.violet} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    <g style={{ scale: `1 ${candle}`, transformOrigin: "32px 32px" }}>
      <path d="M32 16v32" stroke={C.gain} strokeWidth={4.5} strokeLinecap="round" />
      <rect x={24.5} y={23} width={15} height={17} rx={4} fill={C.gain} />
    </g>
  </svg>
);

export const Wordmark: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ fontFamily: display, fontWeight: 700, fontSize: size, letterSpacing: -size * 0.02 }}>
    Rug<span style={{ color: C.gain }}>proof</span>
  </span>
);

/** Candle chart in SVG. `visible` = number of candles drawn (can be fractional for the last one). */
export const Candles: React.FC<{ data: number[][]; visible: number; width: number; height: number; min?: number; max?: number; children?: React.ReactNode }> = ({ data, visible, width, height, min, max, children }) => {
  const lo = min ?? Math.min(...data.map((d) => d[2]));
  const hi = max ?? Math.max(...data.map((d) => d[1]));
  const y = (v: number) => height - ((v - lo) / (hi - lo)) * height * 0.9 - height * 0.05;
  const step = width / data.length;
  return (
    <svg width={width} height={height}>
      {data.slice(0, Math.ceil(visible)).map(([o, h, l, c], i) => {
        const up = c >= o;
        const col = up ? C.gain : C.loss;
        const x = i * step + step / 2;
        const op = i === Math.ceil(visible) - 1 ? Math.min(1, visible - i + 0.0001) : 1;
        return (
          <g key={i} opacity={op}>
            <line x1={x} x2={x} y1={y(h)} y2={y(l)} stroke={col} strokeWidth={Math.max(1, step * 0.12)} />
            <rect x={x - step * 0.32} width={step * 0.64} y={Math.min(y(o), y(c))} height={Math.max(1.5, Math.abs(y(o) - y(c)))} fill={col} rx={step * 0.08} />
          </g>
        );
      })}
      {children}
    </svg>
  );
};

export const priceToY = (data: number[][], height: number) => {
  const lo = Math.min(...data.map((d) => d[2]));
  const hi = Math.max(...data.map((d) => d[1]));
  return (v: number) => height - ((v - lo) / (hi - lo)) * height * 0.9 - height * 0.05;
};
