import { interpolate, useCurrentFrame } from "remotion";
import { C, display } from "./theme";
import { Card, ease, fade, Scene, StepTitle, useLayout } from "./ui";

const OPTIONS = ["Il retire la liquidité ou vend tout", "Il fait auditer le contrat", "Il verrouille la liquidité 2 ans"];

export const FormationScene = () => {
  const frame = useCurrentFrame();
  const { u, portrait } = useLayout();
  const picked = frame >= 75;
  const levels = ["Débutant", "Intermédiaire", "Expert"];
  return (
    <Scene>
      <div style={{ position: "absolute", inset: 0, padding: portrait ? `${160 * u}px ${80 * u}px` : `${110 * u}px ${140 * u}px`, display: "flex", flexDirection: portrait ? "column" : "row", gap: 70 * u, alignItems: "center", justifyContent: "center" }}>
        <div style={{ flex: portrait ? "none" : 1 }}>
          <StepTitle n="1 · LA FORMATION" title="Apprends les pièges avant le marché." sub="Leçons courtes, schémas, quiz. 3 niveaux, anti-arnaques obligatoire." />
          <div style={{ display: "flex", gap: 16 * u, marginTop: 40 * u, justifyContent: portrait ? "center" : "flex-start" }}>
            {levels.map((l, i) => (
              <div key={l} style={{ opacity: fade(frame, 25 + i * 10), fontSize: 34 * u, fontWeight: 600, padding: `${12 * u}px ${24 * u}px`, borderRadius: 999, border: `${2 * u}px solid ${i === 0 ? C.gain : C.border}`, color: i === 0 ? C.gain : C.muted }}>{l}</div>
            ))}
          </div>
        </div>
        <Card style={{ width: portrait ? "100%" : 820 * u, opacity: fade(frame, 15), translate: `${interpolate(fade(frame, 15, 25), [0, 1], [portrait ? 0 : 60 * u, 0])}px ${interpolate(fade(frame, 15, 25), [0, 1], [portrait ? 60 * u : 0, 0])}px` }}>
          <div style={{ fontSize: 30 * u, color: C.gain, fontWeight: 700, letterSpacing: 2 * u }}>🛡️ ANTI-ARNAQUES · QUIZ</div>
          <div style={{ fontFamily: display, fontSize: 50 * u, fontWeight: 700, margin: `${16 * u}px 0 ${28 * u}px` }}>Rug pull : que fait le dev ?</div>
          {OPTIONS.map((o, i) => {
            const right = i === 0;
            const active = picked && right;
            return (
              <div key={o} style={{ fontSize: 36 * u, padding: `${22 * u}px ${28 * u}px`, marginBottom: 16 * u, borderRadius: 20 * u, border: `${2 * u}px solid ${active ? C.gain : C.border}`, backgroundColor: active ? `${C.gain}22` : C.surface2, opacity: fade(frame, 30 + i * 8) }}>
                {o}{active && " ✓"}
              </div>
            );
          })}
          <div style={{ fontSize: 32 * u, color: C.muted, opacity: fade(frame, 85), marginTop: 12 * u }}>
            Le prix s&apos;effondre quand la liquidité disparaît. <span style={{ color: C.violet, fontWeight: 700, opacity: interpolate(frame, [95, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) }}>+20 XP</span>
          </div>
        </Card>
      </div>
    </Scene>
  );
};
