"use client"

import { motion, useReducedMotion } from "motion/react"

// Candles: [open, close, high, low] in chart units (0 = top, 200 = bottom)
const CANDLES: [number, number, number, number][] = [
  [150, 135, 128, 158], [135, 140, 130, 146], [140, 120, 114, 145], [120, 112, 104, 126],
  [112, 118, 106, 124], [118, 98, 92, 121], [98, 90, 82, 104], [90, 96, 84, 101],
  [96, 78, 70, 99], [78, 70, 62, 84],
]
const W = 26

export function HeroVisual() {
  const reduce = useReducedMotion()
  const linePts = CANDLES.map(([, c], i) => `${20 + i * (W + 6) + W / 2},${c}`).join(" ")
  const lastX = 20 + CANDLES.length * (W + 6)

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border bg-surface bg-grid glow-violet" aria-hidden>
      <svg viewBox="0 0 420 240" className="h-full w-full">
        {CANDLES.map(([o, c, h, l], i) => {
          const x = 20 + i * (W + 6)
          const up = c < o
          const color = up ? "#22E58B" : "#FF4D6D"
          return (
            <motion.g
              key={i}
              initial={reduce ? false : { opacity: 0, scaleY: 0.2 }}
              animate={{ opacity: 1, scaleY: 1 }}
              style={{ transformOrigin: `${x + W / 2}px ${o}px` }}
              transition={{ delay: 0.15 + i * 0.12, duration: 0.35 }}
            >
              <line x1={x + W / 2} x2={x + W / 2} y1={h} y2={l} stroke={color} strokeWidth="2" />
              <rect x={x} y={Math.min(o, c)} width={W} height={Math.max(3, Math.abs(o - c))} rx="3" fill={color} />
            </motion.g>
          )
        })}
        <motion.polyline
          points={linePts}
          fill="none"
          stroke="#8B5CF6"
          strokeWidth="2"
          strokeDasharray="4 4"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.2 }}
        />
        {/* The rug candle: drops from the top, gets blocked by the shield */}
        <motion.g
          initial={reduce ? { y: 0 } : { y: -140, opacity: 0 }}
          animate={{ y: [-140, 0, -14, 0], opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.9, times: [0, 0.6, 0.8, 1] }}
        >
          <line x1={lastX + W / 2} x2={lastX + W / 2} y1={60} y2={150} stroke="#FF4D6D" strokeWidth="2" />
          <rect x={lastX} y={70} width={W} height={70} rx="3" fill="#FF4D6D" />
        </motion.g>
        <motion.g
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ transformOrigin: `${lastX + W / 2}px 175px` }}
          transition={{ delay: 2.05, type: "spring", stiffness: 260, damping: 14 }}
        >
          <g transform={`translate(${lastX + W / 2 - 26} 148) scale(0.82)`}>
            <path d="M32 5.5 52.5 12a3.5 3.5 0 0 1 2.5 3.3V30c0 13.2-9.6 23.3-23 28.5C18.6 53.3 9 43.2 9 30V15.3A3.5 3.5 0 0 1 11.5 12Z" fill="#141A26" stroke="#8B5CF6" strokeWidth="5" strokeLinejoin="round" />
            <path d="M32 16v32" stroke="#22E58B" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="24.5" y="23" width="15" height="17" rx="4" fill="#22E58B" />
          </g>
        </motion.g>
      </svg>
      <motion.div
        className="absolute bottom-3 left-3 rounded-full border border-gain/40 bg-background/80 px-3 py-1 text-xs font-semibold text-gain backdrop-blur"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.4 }}
      >
        Rug détecté avant l&apos;achat ✓
      </motion.div>
    </div>
  )
}
