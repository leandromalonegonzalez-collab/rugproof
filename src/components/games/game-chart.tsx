"use client"

import { useEffect, useRef } from "react"
import {
  CandlestickSeries, ColorType, createChart, createSeriesMarkers, LineStyle,
  type IChartApi, type IPriceLine, type ISeriesApi, type ISeriesMarkersPluginApi, type SeriesMarker, type Time, type UTCTimestamp,
} from "lightweight-charts"
import type { Candle } from "@/lib/market/types"
import { priceFormat } from "@/components/trading/price-chart"

export interface GameMarker { time: number; text: string; color: string; position: "aboveBar" | "belowBar"; shape: "arrowUp" | "arrowDown" | "circle" }
export interface GameLine { price: number; title: string; color: string }

/** Static candle chart for mini-games (no live data). `mode="append"` only pushes new candles (replay). */
export function GameChart({ candles, markers = [], lines = [], height = 320, mode = "set" }: {
  candles: Candle[]; markers?: GameMarker[]; lines?: GameLine[]; height?: number; mode?: "set" | "append"
}) {
  const box = useRef<HTMLDivElement>(null)
  const chart = useRef<IChartApi | null>(null)
  const series = useRef<ISeriesApi<"Candlestick"> | null>(null)
  const markersApi = useRef<ISeriesMarkersPluginApi<Time> | null>(null)
  const priceLines = useRef<IPriceLine[]>([])
  const shown = useRef(0)

  useEffect(() => {
    if (!box.current) return
    const c = createChart(box.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "#141A26" }, textColor: "#8A94A8", attributionLogo: true },
      grid: { vertLines: { color: "#1B2333" }, horzLines: { color: "#1B2333" } },
      rightPriceScale: { borderColor: "#263044" },
      timeScale: { borderColor: "#263044", timeVisible: true, secondsVisible: false },
      handleScroll: false, handleScale: false,
    })
    series.current = c.addSeries(CandlestickSeries, {
      upColor: "#22E58B", downColor: "#FF4D6D", borderUpColor: "#22E58B", borderDownColor: "#FF4D6D", wickUpColor: "#22E58B", wickDownColor: "#FF4D6D",
    })
    markersApi.current = createSeriesMarkers(series.current, [])
    chart.current = c
    return () => { c.remove(); chart.current = null; series.current = null; markersApi.current = null; priceLines.current = []; shown.current = 0 }
  }, [])

  useEffect(() => {
    const s = series.current
    if (!s || !candles.length) return
    const toBar = (d: Candle) => ({ time: d.time as UTCTimestamp, open: d.open, high: d.high, low: d.low, close: d.close })
    if (mode === "append" && shown.current > 0 && candles.length >= shown.current) {
      for (const d of candles.slice(shown.current)) s.update(toBar(d))
    } else {
      s.applyOptions({ priceFormat: priceFormat(candles[candles.length - 1].close) })
      s.setData(candles.map(toBar))
      chart.current?.timeScale().fitContent()
    }
    if (mode === "append") chart.current?.timeScale().scrollToRealTime()
    shown.current = candles.length
  }, [candles, mode])

  const mKey = JSON.stringify(markers)
  useEffect(() => {
    const list = (JSON.parse(mKey) as GameMarker[]).sort((a, b) => a.time - b.time)
    markersApi.current?.setMarkers(list.map((m) => ({ ...m, time: m.time as UTCTimestamp })) as SeriesMarker<Time>[])
  }, [mKey])

  const lKey = JSON.stringify(lines)
  useEffect(() => {
    const s = series.current
    if (!s) return
    priceLines.current.forEach((pl) => s.removePriceLine(pl))
    priceLines.current = (JSON.parse(lKey) as GameLine[]).map((l) => s.createPriceLine({ price: l.price, color: l.color, lineWidth: 1, lineStyle: LineStyle.Dashed, axisLabelVisible: true, title: l.title }))
  }, [lKey])

  return <div ref={box} style={{ height }} className="w-full overflow-hidden rounded-xl border border-border" data-testid="game-chart" />
}
