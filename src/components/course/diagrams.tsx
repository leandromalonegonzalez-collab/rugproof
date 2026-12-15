/* eslint-disable react/no-unescaped-entities */
import type { DiagramId } from "@/content/types"

const G = "#22E58B", R = "#FF4D6D", V = "#8B5CF6", T = "#E6EAF2", M = "#8A94A8", S = "#1B2333", Y = "#FFB547"
const txt = { fill: T, fontSize: 12, fontFamily: "Inter, sans-serif" } as const
const small = { fill: M, fontSize: 10, fontFamily: "Inter, sans-serif" } as const

function Candle({ x, o, c, h, l, w = 14 }: { x: number; o: number; c: number; h: number; l: number; w?: number }) {
  const col = c < o ? G : R
  return (<g><line x1={x + w / 2} x2={x + w / 2} y1={h} y2={l} stroke={col} strokeWidth={2} /><rect x={x} y={Math.min(o, c)} width={w} height={Math.max(2, Math.abs(o - c))} rx={2} fill={col} /></g>)
}

function Box({ x, y, w, h, label, sub, color = V }: { x: number; y: number; w: number; h: number; label: string; sub?: string; color?: string }) {
  return (<g><rect x={x} y={y} width={w} height={h} rx={10} fill={S} stroke={color} strokeWidth={2} /><text x={x + w / 2} y={y + h / 2 + (sub ? -2 : 4)} textAnchor="middle" {...txt}>{label}</text>{sub && <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" {...small}>{sub}</text>}</g>)
}

const Arrow = ({ x1, y1, x2, y2, color = M }: { x1: number; y1: number; x2: number; y2: number; color?: string }) => (
  <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2} markerEnd="url(#arr)" /></g>
)

const defs = (<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill={M} /></marker></defs>)

type OHLC = { o: number; c: number; h: number; l: number }
// Same 6 periods drawn three ways (SVG y: smaller = higher price).
const SERIES: OHLC[] = [
  { o: 105, c: 90, h: 82, l: 112 }, { o: 90, c: 96, h: 80, l: 104 }, { o: 96, c: 70, h: 64, l: 100 },
  { o: 70, c: 58, h: 48, l: 78 }, { o: 58, c: 66, h: 52, l: 74 }, { o: 66, c: 42, h: 34, l: 70 },
]
const px = (base: number, i: number) => base + 14 + i * 22

function OhlcBar({ x, o, c, h, l }: { x: number } & OHLC) {
  const col = c < o ? G : R
  return (<g stroke={col} strokeWidth={2}><line x1={x} x2={x} y1={h} y2={l} /><line x1={x - 6} x2={x} y1={o} y2={o} /><line x1={x} x2={x + 6} y1={c} y2={c} /></g>)
}

// Price from 0.01 to 1 (×100) on a linear vs log axis.
const growth = Array.from({ length: 21 }, (_, i) => 0.01 * 10 ** ((2 * i) / 20))
const linPath = growth.map((p, i) => `${i ? "L" : "M"}${(60 + i * 8.5).toFixed(1)} ${(125 - p * 100).toFixed(1)}`).join(" ")
const logPath = growth.map((p, i) => `${i ? "L" : "M"}${(310 + i * 8.5).toFixed(1)} ${(125 - ((Math.log10(p) + 2) / 2) * 100).toFixed(1)}`).join(" ")

const DIAGRAMS: Record<DiagramId, { title: string; svg: React.ReactNode }> = {
  blockchain: { title: "Une chaîne de blocs", svg: (<>{defs}{[0, 1, 2, 3].map((i) => (<g key={i}><Box x={10 + i * 120} y={30} w={90} h={60} label={`Bloc ${i + 1}`} sub="transactions" color={i === 3 ? G : V} />{i < 3 && <Arrow x1={100 + i * 120} y1={60} x2={128 + i * 120} y2={60} />}</g>))}<text x={250} y={120} textAnchor="middle" {...small}>Chaque bloc référence le précédent : modifier le passé casserait toute la chaîne.</text></>) },
  "wallet-keys": { title: "Clés d'un wallet", svg: (<>{defs}<Box x={20} y={40} w={130} h={60} label="Seed phrase" sub="12/24 mots — SECRET" color={R} /><Arrow x1={150} y1={70} x2={190} y2={70} /><Box x={190} y={40} w={120} h={60} label="Clé privée" sub="SECRET" color={R} /><Arrow x1={310} y1={70} x2={350} y2={70} /><Box x={350} y={40} w={130} h={60} label="Adresse" sub="publique, partageable" color={G} /></>) },
  "cex-dex": { title: "CEX vs DEX", svg: (<>{defs}<Box x={20} y={20} w={200} h={100} label="CEX" sub="Entreprise · carnet d'ordres · KYC" color={Y} /><Box x={280} y={20} w={200} h={100} label="DEX" sub="Ton wallet ↔ pool de liquidité" color={V} /><text x={120} y={140} textAnchor="middle" {...small}>Elle garde tes fonds</text><text x={380} y={140} textAnchor="middle" {...small}>Tu gardes tes clés, personne ne filtre les tokens</text></>) },
  mcap: { title: "Market cap = prix × supply", svg: (<><Box x={20} y={40} w={120} h={60} label="0,0001 $" sub="prix" /><text x={160} y={76} {...txt}>×</text><Box x={180} y={40} w={140} h={60} label="1 000 Md" sub="tokens" /><text x={340} y={76} {...txt}>=</text><Box x={360} y={40} w={120} h={60} label="100 M$" sub="market cap" color={G} /></>) },
  "liquidity-pool": { title: "Un pool de liquidité", svg: (<>{defs}<rect x={170} y={20} width={160} height={100} rx={14} fill={S} stroke={V} strokeWidth={2} /><text x={250} y={55} textAnchor="middle" {...txt}>Pool SOL / TOKEN</text><text x={250} y={78} textAnchor="middle" {...small}>x · y = k</text><text x={250} y={98} textAnchor="middle" {...small}>prix = réserve SOL / réserve TOKEN</text><Box x={10} y={45} w={120} h={50} label="Tu envoies SOL" color={G} /><Arrow x1={130} y1={70} x2={168} y2={70} /><Arrow x1={332} y1={70} x2={370} y2={70} /><Box x={370} y={45} w={120} h={50} label="Tu reçois TOKEN" color={G} /></>) },
  slippage: { title: "Plus l'ordre est gros, plus le prix glisse", svg: (<><line x1={40} y1={120} x2={470} y2={120} stroke={M} /><line x1={40} y1={120} x2={40} y2={15} stroke={M} /><path d="M40 110 C 200 105, 330 80, 470 20" stroke={R} strokeWidth={3} fill="none" /><text x={50} y={30} {...small}>slippage</text><text x={380} y={135} {...small}>taille de l'ordre / liquidité</text><circle cx={120} cy={108} r={5} fill={G} /><text x={130} y={100} {...small}>petit ordre</text><circle cx={420} cy={42} r={5} fill={R} /><text x={330} y={40} {...small}>gros ordre</text></>) },
  "order-types": { title: "Types d'ordres", svg: (<><path d="M20 90 L80 70 L130 80 L190 50 L240 60 L300 40 L360 55 L480 30" stroke={T} strokeWidth={2} fill="none" /><line x1={20} y1={20} x2={480} y2={20} stroke={G} strokeDasharray="5 4" /><text x={400} y={14} {...small} fill={G}>Take-profit</text><line x1={20} y1={120} x2={480} y2={120} stroke={R} strokeDasharray="5 4" /><text x={410} y={135} {...small} fill={R}>Stop-loss</text><line x1={20} y1={80} x2={480} y2={80} stroke={V} strokeDasharray="5 4" /><text x={400} y={95} {...small} fill={V}>Limit d'achat</text></>) },
  candle: { title: "Anatomie d'une bougie", svg: (<><Candle x={120} o={100} c={45} h={20} l={125} w={40} /><Candle x={320} o={45} c={100} h={20} l={125} w={40} /><text x={175} y={25} {...small}>plus haut</text><text x={175} y={125} {...small}>plus bas</text><text x={175} y={50} {...small}>clôture</text><text x={175} y={100} {...small}>ouverture</text><text x={140} y={145} textAnchor="middle" {...txt}>Haussière</text><text x={340} y={145} textAnchor="middle" {...txt}>Baissière</text><text x={375} y={50} {...small}>ouverture</text><text x={375} y={100} {...small}>clôture</text></>) },
  "support-resistance": { title: "Support et résistance", svg: (<><rect x={20} y={25} width={460} height={14} fill={R} opacity={0.2} /><rect x={20} y={100} width={460} height={14} fill={G} opacity={0.2} /><path d="M20 105 L70 40 L120 105 L170 35 L230 108 L290 38 L350 104 L420 45 L480 30" stroke={T} strokeWidth={2} fill="none" /><text x={30} y={20} {...small} fill={R}>Résistance</text><text x={30} y={130} {...small} fill={G}>Support</text></>) },
  trend: { title: "Tendance haussière : plus hauts et plus bas croissants", svg: (<><path d="M20 120 L80 80 L110 100 L180 55 L210 75 L280 35 L310 55 L380 20" stroke={G} strokeWidth={2.5} fill="none" /><line x1={20} y1={120} x2={310} y2={55} stroke={V} strokeDasharray="5 4" /><text x={330} y={120} {...small}>ligne de tendance</text></>) },
  "risk-reward": { title: "Ratio risque/rendement 1:3", svg: (<><rect x={60} y={20} width={380} height={66} fill={G} opacity={0.18} /><rect x={60} y={86} width={380} height={22} fill={R} opacity={0.22} /><line x1={60} x2={440} y1={86} y2={86} stroke={T} strokeWidth={2} /><text x={450} y={90} {...small}>entrée</text><text x={450} y={24} {...small} fill={G}>objectif +15 %</text><text x={450} y={112} {...small} fill={R}>stop −5 %</text><text x={250} y={58} textAnchor="middle" {...txt}>gain potentiel = 3 × risque</text></>) },
  "position-size": { title: "Taille de position", svg: (<><Box x={10} y={40} w={140} h={60} label="Capital × 1 %" sub="= risque en $" /><text x={160} y={76} {...txt}>÷</text><Box x={180} y={40} w={140} h={60} label="Distance au stop" sub="en %" /><text x={330} y={76} {...txt}>=</text><Box x={350} y={40} w={140} h={60} label="Taille" sub="à acheter en $" color={G} /></>) },
  "rug-pull": { title: "Rug pull : la liquidité disparaît", svg: (<><path d="M20 110 L80 95 L140 80 L200 60 L260 50 L300 40" stroke={G} strokeWidth={2.5} fill="none" /><path d="M300 40 L310 132" stroke={R} strokeWidth={3} /><path d="M310 132 L480 132" stroke={R} strokeWidth={2} /><text x={320} y={60} {...txt} fill={R}>Le dev retire le pool</text><text x={320} y={78} {...small}>−99 % en une transaction</text></>) },
  honeypot: { title: "Honeypot : achats OK, ventes bloquées", svg: (<>{defs}<Box x={20} y={40} w={130} h={60} label="Achat ✓" color={G} /><Arrow x1={150} y1={70} x2={190} y2={70} /><Box x={190} y={40} w={120} h={60} label="Contrat piégé" color={Y} /><Arrow x1={310} y1={70} x2={350} y2={70} /><Box x={350} y={40} w={130} h={60} label="Vente ✗" sub="bloquée / taxe 100 %" color={R} /></>) },
  "pump-dump": { title: "Pump & dump", svg: (<><path d="M20 115 L120 110 L170 100" stroke={M} strokeWidth={2} fill="none" /><path d="M170 100 L230 40 L270 20" stroke={G} strokeWidth={3} fill="none" /><path d="M270 20 L320 110 L480 118" stroke={R} strokeWidth={3} fill="none" /><text x={40} y={100} {...small}>accumulation discrète</text><text x={180} y={20} {...small}>hype / shill</text><text x={330} y={95} {...small}>les organisateurs vendent</text></>) },
  "bonding-curve": { title: "Bonding curve : le prix monte avec chaque achat", svg: (<><line x1={40} y1={125} x2={470} y2={125} stroke={M} /><line x1={40} y1={125} x2={40} y2={10} stroke={M} /><path d="M40 122 C 200 118, 330 90, 430 20" stroke={V} strokeWidth={3} fill="none" /><line x1={430} y1={10} x2={430} y2={125} stroke={G} strokeDasharray="4 4" /><text x={345} y={140} {...small}>tokens vendus</text><text x={436} y={30} {...small} fill={G}>migration DEX</text><text x={50} y={20} {...small}>prix</text></>) },
  holders: { title: "Distribution des holders", svg: (<>{[["Pool de liquidité", 35, V], ["Dev", 18, R], ["Bundle (5 wallets)", 22, R], ["Top 10 restants", 10, Y], ["Autres", 15, G]].map(([l, p, c], i) => (<g key={i}><text x={10} y={22 + i * 26} {...small}>{l as string}</text><rect x={150} y={10 + i * 26} width={(p as number) * 8} height={16} rx={4} fill={c as string} /><text x={156 + (p as number) * 8} y={22 + i * 26} {...small}>{p as number} %</text></g>))}</>) },
  drawdown: { title: "Gain nécessaire pour compenser une perte", svg: (<>{[[10, 11], [25, 33], [50, 100], [75, 300], [90, 900]].map(([l, g], i) => (<g key={i}><text x={20} y={28 + i * 24} {...small}>−{l} %</text><rect x={70} y={16 + i * 24} width={Math.min(380, g * 0.42 + 4)} height={14} rx={3} fill={i > 1 ? R : Y} /><text x={80 + Math.min(380, g * 0.42 + 4)} y={28 + i * 24} {...small}>+{g} %</text></g>))}</>) },
  "rsi-ma": { title: "Moyenne mobile et RSI", svg: (<><path d="M20 70 L60 60 L90 72 L130 45 L170 52 L210 30 L250 40 L290 25 L330 50 L370 70 L410 65 L480 85" stroke={T} strokeWidth={1.5} fill="none" /><path d="M20 72 C 120 60, 200 40, 290 38 S 420 60, 480 75" stroke={V} strokeWidth={2.5} fill="none" /><line x1={20} y1={110} x2={480} y2={110} stroke={M} strokeDasharray="3 3" /><line x1={20} y1={135} x2={480} y2={135} stroke={M} strokeDasharray="3 3" /><path d="M20 128 L120 118 L210 104 L290 100 L370 126 L480 132" stroke={Y} strokeWidth={2} fill="none" /><text x={430} y={106} {...small}>70</text><text x={430} y={146} {...small}>30</text><text x={25} y={20} {...small} fill={V}>moyenne mobile</text><text x={25} y={150} {...small} fill={Y}>RSI</text></>) },
  "chart-types": { title: "Les mêmes 6 périodes, trois graphiques", svg: (<>
    <path d={SERIES.map((d, i) => `${i ? "L" : "M"}${px(10, i)} ${d.c}`).join(" ")} stroke={V} strokeWidth={2.5} fill="none" />
    {SERIES.map((d, i) => <OhlcBar key={i} x={px(175, i)} {...d} />)}
    {SERIES.map((d, i) => <Candle key={i} x={px(340, i) - 6} w={12} {...d} />)}
    <text x={80} y={145} textAnchor="middle" {...txt}>Ligne</text><text x={80} y={20} textAnchor="middle" {...small}>clôtures seulement</text>
    <text x={245} y={145} textAnchor="middle" {...txt}>Barres OHLC</text><text x={245} y={20} textAnchor="middle" {...small}>tiret gauche = ouverture</text>
    <text x={410} y={145} textAnchor="middle" {...txt}>Bougies</text><text x={410} y={20} textAnchor="middle" {...small}>corps coloré</text>
  </>) },
  "heikin-renko": { title: "Renko (briques) et Heikin Ashi (bougies lissées)", svg: (<>
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={20 + i * 22} y={110 - i * 16} width={20} height={16} rx={2} fill={G} opacity={0.85} />)}
    {[0, 1].map((i) => <rect key={i} x={152 + i * 22} y={46 + i * 16} width={20} height={16} rx={2} fill={R} opacity={0.85} />)}
    <text x={110} y={145} textAnchor="middle" {...txt}>Renko</text><text x={20} y={20} {...small}>1 brique = mouvement fixe, le temps est ignoré</text>
    <Candle x={290} o={115} c={98} h={98} l={120} w={14} /><Candle x={315} o={106} c={86} h={86} l={110} w={14} /><Candle x={340} o={96} c={70} h={66} l={98} w={14} />
    <Candle x={365} o={83} c={58} h={52} l={84} w={14} /><Candle x={390} o={70} c={64} h={50} l={78} w={14} /><Candle x={415} o={67} c={80} h={67} l={92} w={14} /><Candle x={440} o={74} c={96} h={74} l={104} w={14} />
    <text x={375} y={145} textAnchor="middle" {...txt}>Heikin Ashi</text><text x={375} y={20} textAnchor="middle" {...small}>hausse : pas de mèche basse</text><text x={375} y={33} textAnchor="middle" {...small}>baisse : pas de mèche haute</text>
  </>) },
  "log-scale": { title: "Un ×100 sur échelle linéaire et sur échelle logarithmique", svg: (<>
    <line x1={60} y1={125} x2={230} y2={125} stroke={M} /><line x1={60} y1={125} x2={60} y2={20} stroke={M} />
    <line x1={310} y1={125} x2={480} y2={125} stroke={M} /><line x1={310} y1={125} x2={310} y2={20} stroke={M} />
    <path d={linPath} stroke={Y} strokeWidth={2.5} fill="none" /><path d={logPath} stroke={G} strokeWidth={2.5} fill="none" />
    <text x={55} y={29} textAnchor="end" {...small}>1 $</text><text x={55} y={128} textAnchor="end" {...small}>0,01 $</text>
    <text x={305} y={29} textAnchor="end" {...small}>1 $</text><text x={305} y={79} textAnchor="end" {...small}>0,1 $</text><text x={305} y={128} textAnchor="end" {...small}>0,01 $</text>
    <text x={145} y={145} textAnchor="middle" {...txt}>Linéaire : tout semble se passer à la fin</text>
    <text x={395} y={145} textAnchor="middle" {...txt}>Log : chaque ×10 a la même hauteur</text>
  </>) },
  "candle-patterns": { title: "Quatre figures de bougies", svg: (<>
    <line x1={60} x2={60} y1={40} y2={110} stroke={M} strokeWidth={2} /><rect x={50} y={74} width={20} height={3} fill={M} />
    <Candle x={160} o={55} c={45} h={42} l={115} w={20} />
    <Candle x={270} o={100} c={108} h={35} l={110} w={20} />
    <Candle x={368} o={70} c={85} h={65} l={90} w={14} /><Candle x={390} o={92} c={55} h={50} l={96} w={24} />
    <text x={60} y={140} textAnchor="middle" {...txt}>Doji</text><text x={170} y={140} textAnchor="middle" {...txt}>Marteau</text>
    <text x={280} y={140} textAnchor="middle" {...txt}>Étoile filante</text><text x={395} y={140} textAnchor="middle" {...txt}>Avalement haussier</text>
    <text x={60} y={30} textAnchor="middle" {...small}>indécision</text><text x={170} y={30} textAnchor="middle" {...small}>rejet des bas</text>
    <text x={280} y={25} textAnchor="middle" {...small}>rejet des hauts</text><text x={395} y={30} textAnchor="middle" {...small}>le vert englobe le rouge</text>
  </>) },
  "chart-patterns": { title: "Trois figures chartistes classiques", svg: (<>
    <path d="M15 115 L45 40 L70 80 L95 42 L120 112 L150 125" stroke={T} strokeWidth={2} fill="none" /><line x1={15} x2={150} y1={80} y2={80} stroke={R} strokeDasharray="4 3" />
    <path d="M180 110 L200 65 L220 90 L250 35 L280 90 L300 65 L320 118" stroke={T} strokeWidth={2} fill="none" /><line x1={180} x2={330} y1={90} y2={90} stroke={R} strokeDasharray="4 3" />
    <path d="M360 125 L385 45 L400 58 L412 50 L425 66 L437 58 L450 74 L480 25" stroke={T} strokeWidth={2} fill="none" /><line x1={385} x2={445} y1={45} y2={62} stroke={V} strokeDasharray="4 3" /><line x1={400} x2={455} y1={60} y2={78} stroke={V} strokeDasharray="4 3" />
    <text x={82} y={145} textAnchor="middle" {...txt}>Double sommet</text><text x={255} y={145} textAnchor="middle" {...txt}>Tête-épaules</text><text x={420} y={145} textAnchor="middle" {...txt}>Drapeau</text>
    <text x={58} y={96} {...small} fill={R}>creux</text><text x={225} y={106} {...small} fill={R}>ligne de cou</text><text x={350} y={20} {...small}>mât puis consolidation</text>
  </>) },
}

export function Diagram({ id, caption }: { id: DiagramId; caption?: string }) {
  const d = DIAGRAMS[id]
  return (
    <figure className="my-2 rounded-xl border bg-surface p-4">
      <svg viewBox="0 0 500 155" className="w-full" role="img" aria-label={d.title}>{d.svg}</svg>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">{caption ?? d.title}</figcaption>
    </figure>
  )
}
