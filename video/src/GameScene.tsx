import { interpolate, useCurrentFrame } from "remotion";
import { GAME_CANDLES, GAME_CUT } from "./data";
import { C, display } from "./theme";
import { Candles, Card, ease, fade, priceToY, Scene, StepTitle, useLayout } from "./ui";

export const GameScene = () => {
  const frame = useCurrentFrame();
  const { u, portrait } = useLayout();
  const chartW = (portrait ? 920 : 900) * u;
  const chartH = (portrait ? 560 : 520) * u;
  const revealStart = 85;
  const visible = frame < revealStart
    ? interpolate(frame, [10, 45], [0, GAME_CUT], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease })
    : interpolate(frame, [revealStart, revealStart + 30], [GAME_CUT, GAME_CANDLES.length], { extrapolateRight: "clamp" });
  const chosen = frame >= 65;
  const y = priceToY(GAME_CANDLES, chartH);
  const cutX = (GAME_CUT / GAME_CANDLES.length) * chartW;
  return (
    <Scene>
      <div style={{ position: "absolute", inset: 0, padding: portrait ? `${160 * u}px ${80 * u}px` : `${110 * u}px ${140 * u}px`, display: "flex", flexDirection: portrait ? "column" : "row-reverse", gap: 70 * u, alignItems: "center", justifyContent: "center" }}>
        <div style={{ flex: portrait ? "none" : 1 }}>
          <StepTitle n="2 · LES MINI-JEUX" title="Entrée ou pas ?" sub="Un vrai graphique se fige. Tu décides. On révèle la suite. Noté sur ta gestion du risque, pas sur la chance." />
        </div>
        <Card style={{ padding: 32 * u, opacity: fade(frame, 0) }}>
          <Candles data={GAME_CANDLES} visible={visible} width={chartW} height={chartH}>
            <line x1={cutX} x2={cutX} y1={0} y2={chartH} stroke={C.violet} strokeDasharray={`${8 * u} ${8 * u}`} strokeWidth={2 * u} opacity={fade(frame, 45)} />
            <line x1={0} x2={chartW} y1={y(GAME_CANDLES[GAME_CUT - 1][3])} y2={y(GAME_CANDLES[GAME_CUT - 1][3])} stroke={C.muted} strokeDasharray={`${4 * u} ${6 * u}`} strokeWidth={1.5 * u} opacity={fade(frame, 45)} />
          </Candles>
          <div style={{ display: "flex", gap: 20 * u, marginTop: 24 * u }}>
            {["Acheter", "Attendre"].map((b) => {
              const on = chosen && b === "Attendre";
              return <div key={b} style={{ flex: 1, textAlign: "center", fontFamily: display, fontWeight: 700, fontSize: 40 * u, padding: `${20 * u}px 0`, borderRadius: 20 * u, border: `${3 * u}px solid ${on ? C.violet : C.border}`, backgroundColor: on ? `${C.violet}33` : C.surface2, scale: on ? interpolate(frame, [65, 72, 80], [1, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1 }}>{b}</div>;
            })}
          </div>
          <div style={{ marginTop: 22 * u, fontSize: 38 * u, opacity: fade(frame, 115), display: "flex", justifyContent: "space-between" }}>
            <span>Le prix a chuté de <b style={{ color: C.loss }}>−14 %</b></span>
            <b style={{ color: C.gain }}>100 / 100 · bien vu</b>
          </div>
        </Card>
      </div>
    </Scene>
  );
};
