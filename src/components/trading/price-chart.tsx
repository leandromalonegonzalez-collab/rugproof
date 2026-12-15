"use client"

import { useEffect, useRef, useState } from "react"
import {
  CandlestickSeries, ColorType, createChart, HistogramSeries, LineStyle,
  type IChartApi, type IPriceLine, type ISeriesApi, type UTCTimestamp,
} from "lightweight-charts"
import { fetchCandles } from "@/lib/market/client"
import { TIMEFRAMES, type ChainId, type Timeframe } from "@/lib/market/types"
import { TF_SECONDS } from "@/lib/market/normalize"
import { cn } from "@/lib/utils"

export function priceFormat(price: number) {
  const decimals = price >= 1 ? 4 : Math.min(12, Math.max(4, Math.ceil(-Math.log10(price)) + 3))
  return { type: "price" as const, precision: decimals, minMove: Number((10 ** -decimals).toFixed(decimals)) }
}

export interface ChartLine { price: number; label: string; kind: "entry" | "sl" | "tp" | "limit" }

const LINE_COLOR = { entry: "#8A94A8", sl: "#FF4D6D", tp: "#22E58B", limit: "#8B5CF6" }

/** Candlestick chart (TradingView Lightweight Charts™, attribution logo kept on purpose). */
export function PriceChart({ chainId, pairAddress, livePrice, lines = [] }: {
  chainId: ChainId; pairAddress: string; livePrice: number | null; lines?: ChartLine[]
}) {
  const box = useRef<HTMLDivElement>(null)
  const chart = useRef<IChartApi | null>(null)
  const candles = useRef<ISeriesApi<"Candlestick"> | null>(null)
  const volume = useRef<ISeriesApi<"Histogram"> | null>(null)
  const last = useRef<{ time: number; open: number; high: number; low: number; close: number } | null>(null)
  const priceLines = useRef<IPriceLine[]>([])
  const [tf, setTf] = useState<Timeframe>("1h")
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading")
  const [source, setSource] = useState("")

  // create chart once
  useEffect(() => {
    if (!box.current) return
    const c = createChart(box.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "#141A26" }, textColor: "#8A94A8", fontFamily: "var(--font-sans)", attributionLogo: true },
      grid: { vertLines: { color: "#1B2333" }, horzLines: { color: "#1B2333" } },
      rightPriceScale: { borderColor: "#263044" },
      timeScale: { borderColor: "#263044", timeVisible: true, secondsVisible: false },
      crosshair: { mode: 1 },
    })
    candles.current = c.addSeries(CandlestickSeries, {
      upColor: "#22E58B", downColor: "#FF4D6D", borderUpColor: "#22E58B", borderDownColor: "#FF4D6D", wickUpColor: "#22E58B", wickDownColor: "#FF4D6D",
    })
    volume.current = c.addSeries(HistogramSeries, { priceScaleId: "", priceFormat: { type: "volume" }, color: "#8B5CF655" })
    volume.current.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } })
    chart.current = c
    return () => { c.remove(); chart.current = null; candles.current = null; volume.current = null; priceLines.current = [] }
  }, [])

  // load candles on pair / timeframe change
  useEffect(() => {
    let cancelled = false
    fetchCandles(chainId, pairAddress, tf).then((r) => {
      if (cancelled || !candles.current || !volume.current) return
      if (!r || !r.data.length) { setStatus("error"); return }
      const data = r.data
      candles.current.applyOptions({ priceFormat: priceFormat(data[data.length - 1].close) })
      candles.current.setData(data.map((d) => ({ time: d.time as UTCTimestamp, open: d.open, high: d.high, low: d.low, close: d.close })))
      volume.current.setData(data.map((d) => ({ time: d.time as UTCTimestamp, value: d.volume, color: d.close >= d.open ? "#22E58B44" : "#FF4D6D44" })))
      last.current = { ...data[data.length - 1] }
      chart.current?.timeScale().fitContent()
      setSource(r.source)
      setStatus("ok")
    })
    return () => { cancelled = true }
  }, [chainId, pairAddress, tf])

  // live update of the last candle
  useEffect(() => {
    const l = last.current
    if (!livePrice || !l || !candles.current) return
    const step = TF_SECONDS[tf]
    const nowBucket = Math.floor(Date.now() / 1000 / step) * step
    const next = nowBucket > l.time
      ? { time: nowBucket, open: l.close, high: Math.max(l.close, livePrice), low: Math.min(l.close, livePrice), close: livePrice }
      : { ...l, high: Math.max(l.high, livePrice), low: Math.min(l.low, livePrice), close: livePrice }
    try {
      candles.current.update({ ...next, time: next.time as UTCTimestamp })
      last.current = next
    } catch { /* out-of-order update after a timeframe switch: ignore */ }
  }, [livePrice, tf])

  // entry / SL / TP lines
  const linesKey = JSON.stringify(lines)
  useEffect(() => {
    const s = candles.current
    if (!s) return
    priceLines.current.forEach((pl) => s.removePriceLine(pl))
    priceLines.current = (JSON.parse(linesKey) as ChartLine[]).map((l) => s.createPriceLine({
      price: l.price, color: LINE_COLOR[l.kind], lineWidth: 1, lineStyle: l.kind === "entry" ? LineStyle.Dotted : LineStyle.Dashed, axisLabelVisible: true, title: l.label,
    }))
  }, [linesKey, status])

  return (
    <div className="rounded-2xl border border-border bg-surface p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex gap-1" role="group" aria-label="Unité de temps">
          {TIMEFRAMES.map((t) => (
            <button key={t} onClick={() => { setStatus("loading"); setTf(t) }} aria-pressed={tf === t}
              className={cn("rounded-md px-2 py-1 text-xs font-semibold", tf === t ? "bg-violet-strong text-white" : "text-muted-foreground hover:bg-surface-2")}>
              {t}
            </button>
          ))}
        </div>
        <span className="truncate text-[11px] text-muted-foreground">{status === "ok" ? `Bougies : ${source}` : status === "loading" ? "Chargement…" : ""}</span>
      </div>
      <div className="relative h-[360px] w-full" data-testid="price-chart">
        <div ref={box} className="absolute inset-0" />
        {status === "error" && (
          <div className="absolute inset-0 grid place-items-center bg-surface/90 p-6 text-center text-sm text-muted-foreground">
            Historique indisponible pour cette paire (limite de l&apos;API GeckoTerminal ou pool trop récent). Le prix en direct continue de fonctionner.
          </div>
        )}
      </div>
    </div>
  )
}
