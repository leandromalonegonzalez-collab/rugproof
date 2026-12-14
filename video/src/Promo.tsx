import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { LogoScene } from "./LogoScene";
import { FormationScene } from "./FormationScene";
import { GameScene } from "./GameScene";
import { DemoScene } from "./DemoScene";
import { CtaScene } from "./CtaScene";

export const TRANSITION = 15;
export const PROMO_DURATION = 105 + 150 + 150 + 165 + 150 - 4 * TRANSITION;

export const Promo = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Logo" durationInFrames={105}><LogoScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />
    <TransitionSeries.Sequence name="Formation" durationInFrames={150}><FormationScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />
    <TransitionSeries.Sequence name="Mini-jeu" durationInFrames={150}><GameScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />
    <TransitionSeries.Sequence name="Compte démo" durationInFrames={165}><DemoScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />
    <TransitionSeries.Sequence name="CTA" durationInFrames={150}><CtaScene /></TransitionSeries.Sequence>
  </TransitionSeries>
);
