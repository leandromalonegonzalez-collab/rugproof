import { Composition, Folder } from "remotion";
import { Promo, PROMO_DURATION } from "./Promo";
import { LogoScene } from "./LogoScene";
import { FormationScene } from "./FormationScene";
import { GameScene } from "./GameScene";
import { DemoScene } from "./DemoScene";
import { CtaScene } from "./CtaScene";

const scenes = [
  { id: "Logo", component: LogoScene, durationInFrames: 105 },
  { id: "Formation", component: FormationScene, durationInFrames: 150 },
  { id: "MiniJeu", component: GameScene, durationInFrames: 150 },
  { id: "CompteDemo", component: DemoScene, durationInFrames: 165 },
  { id: "CTA", component: CtaScene, durationInFrames: 150 },
];

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Promo-16x9" component={Promo} width={1920} height={1080} fps={30} durationInFrames={PROMO_DURATION} />
    <Composition id="Promo-9x16" component={Promo} width={1080} height={1920} fps={30} durationInFrames={PROMO_DURATION} />
    <Folder name="Scenes">
      {scenes.map((s) => <Composition key={s.id} id={s.id} component={s.component} width={1920} height={1080} fps={30} durationInFrames={s.durationInFrames} />)}
    </Folder>
  </>
);
