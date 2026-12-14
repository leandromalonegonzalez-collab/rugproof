import { interpolate, useCurrentFrame } from "remotion";
import { DEMO_CANDLES } from "./data";
import { C, display } from "./theme";
import { Candles, Card, ease, fade, Scene, StepTitle, useLayout } from "./ui";

export const DemoScene = () => {
  const frame = useCurrentFrame();
  const { u, portrait } = useLayout();
  const chartW = (portrait ? 920 : 860) * u;
  const chartH = (portrait ? 380 : 280) * u;
  const visible = interpolate(frame, [5, 150], [40, DEMO_CANDLES.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const row = (label: string, value: string, color: string = C.text) => (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 * u, padding: `${8 * u}px 0` }}><span style={{ color: C.muted }}>{label}</span><b style={{ color }}>{value}</b></div>
  );
  return (
    <Scene>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, backgroundColor: C.violet, color: "white", textAlign: "center", fontWeight: 700, letterSpacing: 6 * u, fontSize: 28 * u, padding: `${12 * u}px 0` }}>ARGENT FICTIF · COMPTE DÉMO · AUCUNE TRANSACTION RÉELLE</div>
      <div style={{ position: "absolute", inset: 0, padding: portrait ? `${170 * u}px ${80 * u}px` : `${110 * u}px ${140 * u}px ${50 * u}px`, display: "flex", flexDirection: portrait ? "column" : "row", gap: 60 * u, alignItems: "center", justifyContent: "center" }}>
        <div style={{ flex: portrait ? "none" : 1 }}>
          <StepTitle n="3 · LE COMPTE DÉMO" title="Prix réels. Argent fictif." sub="1 000 $ fictifs, frais et slippage simulés, stop-loss, journal obligatoire." />
        </div>
        <Card style={{ padding: 32 * u, width: chartW + 64 * u, opacity: fade(frame, 5) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 * u }}>
            <span style={{ fontFamily: display, fontWeight: 700, fontSize: 46 * u }}>WIF</span>
            <span style={{ fontSize: 32 * u, color: C.muted }}>Bougies 5 min · en direct</span>
          </div>
          <Candles data={DEMO_CANDLES} visible={visible} width={chartW} height={chartH} />
          <div style={{ marginTop: 16 * u, opacity: fade(frame, 25) }}>
            {row("Montant", "150 $ fictifs")}
            {row("Stop-loss", "−8 %", C.loss)}
            {row("Perte si stop touché", "−12 $ (1,2 % du capital)", C.warn)}
          </div>
          <div style={{ marginTop: 16 * u, fontSize: 32 * u, padding: `${18 * u}px ${24 * u}px`, borderRadius: 18 * u, backgroundColor: `${C.loss}1f`, color: C.loss, border: `${2 * u}px solid ${C.loss}66`, opacity: fade(frame, 55), translate: `0px ${interpolate(fade(frame, 55, 20), [0, 1], [20 * u, 0])}px` }}>
            ⚠ 150 $ = 15 % du capital. Au-delà de 10 %, un seul rug peut détruire ton compte.
          </div>
          <div style={{ marginTop: 16 * u, fontSize: 32 * u, padding: `${18 * u}px ${24 * u}px`, borderRadius: 18 * u, backgroundColor: `${C.gain}1a`, border: `${2 * u}px solid ${C.gain}66`, opacity: interpolate(frame, [105, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) }}>
            <b style={{ color: C.gain }}>Stop-loss déclenché</b> · perte limitée, capital préservé.
          </div>
        </Card>
      </div>
    </Scene>
  );
};
