import { loadFont as loadDisplay } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadBody } from "@remotion/google-fonts/Inter";

export const display = loadDisplay("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
export const body = loadBody("normal", { weights: ["400", "600", "700"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#0B0F17",
  surface: "#141A26",
  surface2: "#1B2333",
  border: "#263044",
  gain: "#22E58B",
  loss: "#FF4D6D",
  violet: "#8B5CF6",
  text: "#E6EAF2",
  muted: "#8A94A8",
  warn: "#FFB547",
};

export const RISK = "Les memecoins sont extrêmement volatils. La majorité des traders perdent de l'argent. Contenu éducatif, pas un conseil en investissement.";
