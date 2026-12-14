import { interpolate, useCurrentFrame } from "remotion";
import { C, display, RISK } from "./theme";
import { ease, fade, LogoMark, Scene, useLayout, Wordmark } from "./ui";

export const CtaScene = () => {
  const frame = useCurrentFrame();
  const { u } = useLayout();
  return (
    <Scene>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 * u, padding: `0 ${100 * u}px`, textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 * u, opacity: fade(frame, 0) }}>
          <LogoMark size={130 * u} />
          <Wordmark size={110 * u} />
        </div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 84 * u, lineHeight: 1.1, opacity: fade(frame, 10), translate: `0px ${interpolate(fade(frame, 10, 20), [0, 1], [24 * u, 0])}px` }}>
          Apprends à comprendre.<br /><span style={{ color: C.gain }}>Apprends à limiter tes pertes.</span>
        </div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 52 * u, color: C.bg, backgroundColor: C.gain, borderRadius: 999, padding: `${24 * u}px ${60 * u}px`, opacity: fade(frame, 30), scale: interpolate(frame, [30, 45], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) }}>
          Commencer gratuitement
        </div>
        <div style={{ fontSize: 32 * u, color: C.muted, opacity: fade(frame, 40) }}>Aucun wallet · aucune transaction réelle · 100 % fictif</div>
        <div style={{ fontSize: 26 * u, color: C.warn, opacity: fade(frame, 50), maxWidth: 1400 * u, border: `${2 * u}px solid ${C.warn}55`, borderRadius: 18 * u, padding: `${14 * u}px ${24 * u}px` }}>{RISK}</div>
      </div>
    </Scene>
  );
};
