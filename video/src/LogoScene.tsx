import { interpolate, useCurrentFrame } from "remotion";
import { C } from "./theme";
import { ease, fade, LogoMark, Scene, useLayout, Wordmark } from "./ui";

export const LogoScene = () => {
  const frame = useCurrentFrame();
  const { u } = useLayout();
  return (
    <Scene>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 * u }}>
        <div style={{ scale: interpolate(frame, [0, 30], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) }}>
          <LogoMark size={260 * u} draw={interpolate(frame, [0, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease })} candle={interpolate(frame, [22, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease })} />
        </div>
        <div style={{ opacity: fade(frame, 40), translate: `0px ${interpolate(fade(frame, 40, 20), [0, 1], [24 * u, 0])}px` }}>
          <Wordmark size={150 * u} />
        </div>
        <div style={{ opacity: fade(frame, 60), fontSize: 50 * u, color: C.muted, textAlign: "center", padding: `0 ${80 * u}px` }}>
          Apprends le memecoin <span style={{ color: C.text, fontWeight: 600 }}>sans te faire rug.</span>
        </div>
      </div>
    </Scene>
  );
};
