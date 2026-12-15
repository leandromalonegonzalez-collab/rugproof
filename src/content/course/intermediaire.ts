import type { LevelCourse } from "../types"
import { mod } from "../types"

const graphiques = mod("intermediaire", "lire-un-graphique", { title: "Lire un graphique", emoji: "🕯️", description: "Bougies, unités de temps, supports et résistances, tendance, volume." }, [
  {
    slug: "bougies", title: "Les bougies japonaises", minutes: 4,
    blocks: [
      { type: "p", text: "Une [[bougie|chandelier]] résume ce qui s'est passé pendant une période : le prix d'ouverture, le plus haut, le plus bas et le prix de clôture (OHLC)." },
      { type: "diagram", id: "candle", caption: "Corps = ouverture → clôture. Mèches = extrêmes atteints." },
      { type: "list", items: ["**Verte** : la clôture est au-dessus de l'ouverture.", "**Rouge** : la clôture est en dessous.", "Une **longue mèche haute** : les acheteurs ont poussé, les vendeurs ont repris la main.", "Une **longue mèche basse** : forte vente, puis rachat."] },
      { type: "callout", tone: "warn", text: "Une bougie seule ne prédit rien. Sur un memecoin peu liquide, un seul gros ordre suffit à dessiner une mèche spectaculaire." },
    ],
    quiz: [
      { id: "q1", q: "Une bougie rouge signifie…", options: ["Le prix a clôturé sous l'ouverture", "Le token est un scam", "Le volume est nul", "Le prix a forcément baissé de 10 %"], answer: 0, explain: "Rouge = clôture inférieure à l'ouverture, sur la période de la bougie." },
      { id: "q2", q: "Une longue mèche basse indique…", options: ["Que personne n'a vendu", "Une forte baisse en cours de période, puis un rachat", "Un rug pull certain", "Une erreur d'affichage"], answer: 1, explain: "Le prix est descendu très bas pendant la période, puis remonté avant la clôture." },
    ],
  },
  {
    slug: "unites-de-temps", title: "Unités de temps : 5 min, 1 h, 1 jour", minutes: 3,
    blocks: [
      { type: "p", text: "La même courbe raconte des histoires différentes selon l'[[unité de temps|timeframe]]. En 5 minutes, tout ressemble à une tendance. En 1 jour, ces mouvements deviennent du bruit." },
      { type: "list", items: ["Commence par une unité **longue** (4 h ou 1 j) pour voir le contexte.", "Descends ensuite (1 h, 15 min) pour affiner l'entrée.", "Plus l'unité est courte, plus il y a de faux signaux et de frais cumulés."] },
      { type: "example", title: "Même token, deux lectures", text: "En 5 min, le token « explose » de +20 %. En 1 jour, on voit qu'il a perdu 70 % depuis son sommet et que ce +20 % est un petit rebond dans une chute." },
      { type: "callout", tone: "tip", text: "Dans le compte démo, change d'unité de temps avant chaque trade : c'est l'habitude la plus simple pour éviter d'acheter un rebond dans une chute." },
    ],
    quiz: [
      { id: "q1", q: "Avant d'entrer, on regarde d'abord…", options: ["L'unité la plus courte", "Une unité longue pour le contexte", "Uniquement le prix actuel", "Le nombre de followers"], answer: 1, explain: "Le contexte long évite de confondre un rebond avec une tendance." },
    ],
  },
  {
    slug: "supports-resistances", title: "Supports et résistances", minutes: 4,
    blocks: [
      { type: "p", text: "Un [[support]] est une zone où le prix a plusieurs fois rebondi vers le haut. Une [[résistance]] est une zone où il a plusieurs fois été rejeté vers le bas." },
      { type: "diagram", id: "support-resistance" },
      { type: "list", items: ["Ce sont des **zones**, pas des lignes au centime près.", "Plus une zone a été testée, plus elle est visible… et plus sa cassure attire l'attention.", "Un support cassé devient souvent une résistance (et inversement).", "Ton stop-loss se place logiquement **sous** le support qui justifie ton entrée."] },
      { type: "callout", tone: "warn", text: "Sur un memecoin, aucun support ne résiste à un rug pull ou à la vente massive d'un gros holder. L'analyse graphique ne remplace jamais la checklist anti-rug." },
    ],
    quiz: [
      { id: "q1", q: "Tu achètes sur un rebond de support. Où mettre le stop ?", options: ["Bien au-dessus du prix", "Juste sous la zone de support", "Pas besoin de stop", "Au plus haut historique"], answer: 1, explain: "Si le support casse, la raison de ton entrée disparaît : tu sors." },
      { id: "q2", q: "Un support cassé…", options: ["Disparaît pour toujours", "Devient souvent une résistance", "Garantit un rebond", "Signifie que le token est sûr"], answer: 1, explain: "Les anciens acheteurs veulent souvent revendre à leur prix d'entrée, ce qui freine la remontée." },
    ],
  },
  {
    slug: "tendance-volume", title: "Tendance et volume", minutes: 4,
    blocks: [
      { type: "diagram", id: "trend" },
      { type: "p", text: "Une [[tendance]] haussière enchaîne des sommets et des creux de plus en plus hauts. Une tendance baissière, l'inverse. Entre les deux : un range." },
      { type: "p", text: "Le [[volume]] mesure combien a été échangé. Un mouvement **avec** du volume est plus crédible qu'un mouvement sans volume." },
      { type: "list", items: ["Hausse + volume en hausse : intérêt réel (pour l'instant).", "Hausse + volume qui s'effondre : essoufflement possible.", "Volume énorme sur une bougie rouge géante : souvent une sortie de gros holders."] },
      { type: "callout", tone: "danger", text: "Le volume peut être faux : du [[wash trading]] (un même acteur achète et vend à lui-même) fait gonfler le volume pour attirer les acheteurs. Compare le volume à la liquidité et au nombre de transactions." },
    ],
    quiz: [
      { id: "q1", q: "Volume 24 h de 5 M$ pour 20 k$ de liquidité et 40 transactions. Tu penses…", options: ["Énorme intérêt, j'achète", "Volume suspect, possible wash trading", "C'est normal", "Le token est audité"], answer: 1, explain: "Un volume 250× supérieur à la liquidité avec peu de transactions est un signal de volume artificiel." },
      { id: "q2", q: "Tendance haussière = ?", options: ["Des sommets et creux de plus en plus hauts", "Une seule bougie verte", "Un tweet positif", "Un prix inférieur à 1 $"], answer: 0, explain: "La structure de sommets et creux définit la tendance." },
    ],
  },
])

const indicateurs = mod("intermediaire", "indicateurs", { title: "Indicateurs (et leurs limites)", emoji: "📈", description: "RSI, moyennes mobiles : ce qu'ils disent, ce qu'ils ne disent pas." }, [
  {
    slug: "rsi-moyennes-mobiles", title: "RSI et moyennes mobiles", minutes: 5,
    blocks: [
      { type: "diagram", id: "rsi-ma" },
      { type: "p", text: "Une [[moyenne mobile]] lisse le prix sur N bougies. Elle aide à voir la tendance : prix au-dessus d'une moyenne qui monte = contexte plutôt haussier." },
      { type: "p", text: "Le [[RSI]] (0 à 100) mesure la vitesse des derniers mouvements. Au-dessus de 70 on parle de « surachat », sous 30 de « survente »." },
      { type: "callout", tone: "warn", text: "Sur un memecoin en pleine euphorie, le RSI peut rester au-dessus de 80 pendant des heures, puis le prix s'effondre de 90 % sans prévenir. Un RSI bas ne veut pas dire « pas cher » : un token qui rug a un RSI très bas jusqu'à zéro." },
      { type: "list", items: ["Les indicateurs sont **calculés à partir du prix** : ils sont en retard sur lui.", "Ils ne voient ni la liquidité, ni les holders, ni le dev qui vend.", "Utilise-les pour **confirmer** un plan, jamais comme seule raison d'entrer."] },
    ],
    quiz: [
      { id: "q1", q: "RSI à 15 sur un nouveau memecoin qui chute :", options: ["Achat garanti", "Survente, mais aucune garantie de rebond", "Le token est sûr", "Le dev va racheter"], answer: 1, explain: "Un token peut rester en survente jusqu'à zéro, surtout en cas de rug." },
      { id: "q2", q: "Pourquoi une moyenne mobile est-elle « en retard » ?", options: ["Elle est calculée à partir des prix passés", "Elle utilise des données truquées", "Elle est mise à jour une fois par mois", "Elle n'est pas en retard"], answer: 0, explain: "Elle moyenne les N dernières bougies : elle réagit après le prix." },
    ],
  },
])

const analyse = mod("intermediaire", "analyse-graphique", { title: "Analyse de graphiques", emoji: "📉", description: "Types de graphiques, échelle log, figures de bougies, figures chartistes, divergences, méthode complète." }, [
  {
    slug: "types-de-graphiques", title: "Ligne, barres, bougies : les 3 graphiques de base", minutes: 4,
    blocks: [
      { type: "p", text: "Un même historique de prix peut s'afficher de plusieurs façons. Ce sont les mêmes données, présentées avec plus ou moins de détail." },
      { type: "diagram", id: "chart-types" },
      { type: "list", items: [
        "**[[Graphique en ligne]]** : relie les prix de clôture. Parfait pour voir la tendance de fond, mais il cache les mèches, donc les pics et les chutes intra-période.",
        "**[[Barres OHLC]]** : un trait vertical du plus bas au plus haut, un tiret à gauche pour l'ouverture, un tiret à droite pour la clôture. Même information qu'une bougie, plus sobre.",
        "**[[Bougies|bougie]]** : le format par défaut de DexScreener et du compte démo. Le corps coloré rend la lutte acheteurs/vendeurs visible d'un coup d'œil.",
        "**Graphique en aire** : une ligne dont le dessous est coloré. Joli pour un résumé, inutile pour décider d'une entrée.",
      ] },
      { type: "callout", tone: "tip", text: "Passe en ligne pour juger la tendance sur plusieurs semaines, puis reviens en bougies pour placer ton entrée et ton stop." },
      { type: "callout", tone: "warn", text: "Un graphique en ligne peut masquer une mèche de −60 % : un stop placé à −30 % aurait été touché alors que la ligne semble calme." },
    ],
    quiz: [
      { id: "q1", q: "Que cache un graphique en ligne ?", options: ["La clôture", "Les plus hauts et plus bas de chaque période", "La date", "Le nom du token"], answer: 1, explain: "Il ne relie que les clôtures : les mèches disparaissent." },
      { id: "q2", q: "Barres OHLC et bougies contiennent…", options: ["La même information, dessinée autrement", "Des données différentes", "Seulement le volume", "Seulement la clôture"], answer: 0, explain: "Ouverture, plus haut, plus bas, clôture dans les deux cas." },
    ],
  },
  {
    slug: "heikin-ashi-renko", title: "Heikin Ashi et Renko : les graphiques lissés", minutes: 4,
    blocks: [
      { type: "p", text: "Certains graphiques filtrent le bruit pour rendre la tendance plus lisible. Ils sont utiles, à condition de savoir qu'ils **ne montrent pas les vrais prix**." },
      { type: "diagram", id: "heikin-renko" },
      { type: "h", text: "Heikin Ashi" },
      { type: "p", text: "Chaque bougie [[Heikin Ashi]] est une moyenne : clôture = moyenne de l'ouverture, du haut, du bas et de la clôture ; ouverture = milieu de la bougie précédente. Résultat : des séries de bougies de la même couleur." },
      { type: "list", items: ["Bougies vertes **sans mèche basse** : tendance haussière forte.", "Bougies rouges **sans mèche haute** : tendance baissière forte.", "Petits corps avec mèches des deux côtés : indécision, possible changement."] },
      { type: "h", text: "Renko" },
      { type: "p", text: "Le [[Renko]] dessine des briques de taille fixe (par exemple 5 %) et **ignore le temps** : s'il ne se passe rien pendant 6 heures, aucune brique n'apparaît. Les supports et résistances y sont très nets." },
      { type: "callout", tone: "danger", text: "Ne place jamais un ordre en lisant le prix sur un Heikin Ashi ou un Renko : le prix affiché n'est pas celui du marché. Vérifie toujours sur un graphique en bougies classique." },
    ],
    quiz: [
      { id: "q1", q: "Une série de bougies Heikin Ashi vertes sans mèche basse indique…", options: ["Une tendance haussière forte", "Un rug pull", "Un volume nul", "Une erreur"], answer: 0, explain: "L'absence de mèche basse signifie que la moyenne ne recule pas : tendance nette." },
      { id: "q2", q: "Sur un graphique Renko, une nouvelle brique apparaît quand…", options: ["Une heure passe", "Le prix bouge d'un montant fixe", "Un holder achète", "Le volume double"], answer: 1, explain: "Le Renko ignore le temps : seul le mouvement de prix compte." },
      { id: "q3", q: "Peut-on lire son prix d'entrée exact sur un Heikin Ashi ?", options: ["Oui", "Non, ce sont des prix moyennés", "Seulement sur Solana", "Seulement en 1 jour"], answer: 1, explain: "Les bougies Heikin Ashi sont calculées, elles ne montrent pas les prix réels." },
    ],
  },
  {
    slug: "echelle-log", title: "Échelle linéaire ou logarithmique", minutes: 4,
    blocks: [
      { type: "p", text: "Sur une échelle **linéaire**, chaque centimètre vaut le même nombre de dollars. Sur une [[échelle logarithmique]], chaque centimètre vaut le même **pourcentage**." },
      { type: "diagram", id: "log-scale" },
      { type: "list", items: ["Un memecoin qui passe de 0,01 $ à 1 $ fait ×100. En linéaire, toute la hausse semble concentrée à la fin, et le début est écrasé contre l'axe.", "En log, un ×10 a toujours la même hauteur : tu vois les vraies phases d'accélération et de ralentissement.", "Une ligne de tendance tracée en linéaire et en log ne passe pas aux mêmes endroits. Sur les gros mouvements, la version log est la plus pertinente."] },
      { type: "h", text: "Prix ou market cap ?" },
      { type: "p", text: "DexScreener permet d'afficher la [[market cap]] à la place du prix. La forme du graphique est la même (le prix est multiplié par la supply), mais raisonner en market cap évite l'illusion des prix minuscules : « 0,00001 $ » ne veut pas dire « pas cher »." },
      { type: "callout", tone: "tip", text: "Réflexe : dès qu'un graphique couvre plus d'un ×3, passe en échelle log (bouton « log » en bas à droite sur la plupart des outils)." },
    ],
    quiz: [
      { id: "q1", q: "Sur une échelle log, passer de 0,1 $ à 1 $ prend la même hauteur que…", options: ["De 1 $ à 2 $", "De 0,01 $ à 0,1 $", "De 0,5 $ à 1 $", "Rien"], answer: 1, explain: "Ce sont deux ×10 : même hauteur en logarithmique." },
      { id: "q2", q: "Pourquoi préférer la log pour un memecoin qui a fait ×50 ?", options: ["Elle montre les variations en pourcentage", "Elle cache les pertes", "Elle est plus jolie", "Elle est obligatoire"], answer: 0, explain: "En linéaire, le début du mouvement est écrasé et illisible." },
    ],
  },
  {
    slug: "figures-de-bougies", title: "Figures de bougies : doji, marteau, avalement", minutes: 5,
    blocks: [
      { type: "p", text: "Certaines bougies, ou groupes de bougies, racontent un rapport de force particulier. Elles n'ont de sens qu'**à un endroit clé** : sur un support, une résistance, ou après un long mouvement." },
      { type: "diagram", id: "candle-patterns" },
      { type: "list", items: [
        "**[[Doji]]** : ouverture ≈ clôture. Personne n'a gagné la période. Après une longue hausse, c'est un signal d'essoufflement possible.",
        "**[[Marteau]]** : petit corps en haut, longue [[mèche]] basse. Les vendeurs ont poussé fort, les acheteurs ont tout repris. Intéressant sur un support.",
        "**Étoile filante** : l'inverse du marteau, longue mèche haute. Rejet des prix hauts, souvent sous une résistance.",
        "**[[Avalement]] haussier** : une bougie verte dont le corps englobe entièrement la rouge précédente. L'avalement baissier est la version inverse.",
      ] },
      { type: "example", title: "Lecture correcte", text: "Le token revient sur son support à 0,020 $ en 1 h. Une bougie marteau se forme, avec un volume supérieur aux bougies précédentes. Tu as un **indice**, pas une certitude : tu attends la clôture de la bougie suivante au-dessus du marteau avant d'agir, stop sous la mèche." },
      { type: "callout", tone: "warn", text: "Une figure ne compte qu'une fois la bougie **clôturée**. Un marteau à mi-période peut finir en grosse bougie rouge. Et sur un memecoin peu liquide, un seul ordre suffit à dessiner n'importe quelle figure." },
    ],
    quiz: [
      { id: "q1", q: "Un doji signifie…", options: ["Indécision : ouverture et clôture presque égales", "Hausse garantie", "Rug pull", "Volume énorme"], answer: 0, explain: "Ni les acheteurs ni les vendeurs n'ont pris le dessus." },
      { id: "q2", q: "Un marteau est le plus intéressant…", options: ["N'importe où", "Sur un support, après une baisse", "Au milieu d'un range", "Sur un token de 2 minutes"], answer: 1, explain: "Une figure prend du sens à un niveau clé." },
      { id: "q3", q: "Quand une figure de bougie est-elle valide ?", options: ["Dès qu'elle apparaît", "Une fois la bougie clôturée", "Quand un influenceur la partage", "Jamais"], answer: 1, explain: "Avant la clôture, la bougie peut complètement changer de forme." },
    ],
  },
  {
    slug: "figures-chartistes", title: "Figures chartistes : double sommet, tête-épaules, triangle, drapeau", minutes: 5,
    blocks: [
      { type: "p", text: "Une [[figure chartiste]] est une forme dessinée par le prix sur des dizaines de bougies. Elle sert surtout à repérer **où** le scénario est validé ou invalidé." },
      { type: "diagram", id: "chart-patterns" },
      { type: "list", items: [
        "**[[Double sommet]]** : deux échecs sur la même [[résistance]]. Le signal baissier n'est validé que si le prix casse le creux entre les deux sommets. (Le double creux est la version haussière.)",
        "**[[Tête-épaules]]** : trois sommets, celui du milieu plus haut. La cassure de la « ligne de cou » valide la figure.",
        "**[[Triangle]]** : le prix se resserre entre deux lignes. La [[cassure]], avec du volume, indique souvent la direction suivante.",
        "**[[Drapeau]]** : après une hausse verticale (le mât), le prix consolide en pente douce. Une reprise au-dessus du drapeau prolonge souvent le mouvement.",
      ] },
      { type: "callout", tone: "danger", text: "Sur les memecoins, le « bull flag » est la figure préférée des pumpers : ils laissent le prix consolider pour attirer les acheteurs, puis vendent sur la cassure. Les [[fakeout|fakeout]]s sont fréquents : attends la clôture au-delà du niveau et un volume réel." },
      { type: "callout", tone: "tip", text: "Une figure te donne surtout un **point d'invalidation** : l'endroit où ton idée est fausse. C'est là que va ton stop-loss." },
    ],
    quiz: [
      { id: "q1", q: "Un double sommet est validé quand…", options: ["Le prix touche le second sommet", "Le prix casse le creux entre les deux sommets", "Le volume est nul", "Le RSI dépasse 70"], answer: 1, explain: "Tant que le creux tient, ce n'est qu'un range." },
      { id: "q2", q: "Le principal intérêt d'une figure chartiste est…", options: ["Prédire le prix exact", "Donner un niveau d'invalidation pour placer son stop", "Garantir un gain", "Remplacer la checklist anti-rug"], answer: 1, explain: "Elle dit où ton scénario devient faux." },
      { id: "q3", q: "Un bull flag sur un memecoin de 3 heures :", options: ["Achat sans risque", "Figure souvent exploitée par les pumpers, prudence", "Signe d'audit", "Signal d'airdrop"], answer: 1, explain: "Les fakeouts sont très fréquents sur les tokens jeunes et manipulés." },
    ],
  },
  {
    slug: "divergences-fibonacci", title: "Divergences et retracements de Fibonacci", minutes: 4,
    blocks: [
      { type: "p", text: "Une [[divergence]] apparaît quand le prix et un indicateur ne racontent pas la même histoire. Exemple : le prix fait un plus haut, mais le [[RSI]] fait un plus bas. La hausse avance avec de moins en moins de force." },
      { type: "list", items: ["**Divergence baissière** : prix plus haut, RSI plus bas → essoufflement de la hausse.", "**Divergence haussière** : prix plus bas, RSI plus haut → la baisse ralentit.", "Une divergence peut durer longtemps avant que le prix ne réagisse, ou ne jamais aboutir."] },
      { type: "p", text: "Les niveaux de [[Fibonacci]] (38,2 %, 50 %, 61,8 %) se tracent entre un creux et un sommet. Ils indiquent les zones où un [[retracement]] est souvent surveillé par les traders." },
      { type: "example", title: "Calcul", text: "Le token passe de 0,010 $ à 0,030 $. Le retracement de 50 % est à 0,020 $ (0,030 − 0,5 × 0,020). Le 61,8 % est à environ 0,0176 $. Si un ancien support se trouve aussi vers 0,020 $, tu as une [[confluence]]." },
      { type: "callout", tone: "warn", text: "Fibonacci n'a rien de magique : ces niveaux fonctionnent parfois parce que beaucoup de gens les regardent. Sans liquidité ni acheteurs, le prix les traverse comme s'ils n'existaient pas." },
    ],
    quiz: [
      { id: "q1", q: "Prix plus haut, RSI plus bas :", options: ["Divergence baissière", "Divergence haussière", "Confluence", "Rug pull"], answer: 0, explain: "La hausse continue avec moins de force." },
      { id: "q2", q: "Hausse de 1 $ à 3 $. Retracement de 50 % ?", options: ["1,5 $", "2 $", "2,5 $", "1 $"], answer: 1, explain: "3 − 0,5 × 2 = 2 $." },
    ],
  },
  {
    slug: "methode-analyse", title: "Analyser un graphique en 6 étapes", minutes: 5,
    blocks: [
      { type: "p", text: "Tout ce module se résume en une routine. Applique-la dans le compte démo avant chaque trade, dans cet ordre." },
      { type: "list", ordered: true, items: [
        "**Sécurité d'abord** : liquidité, holders, âge du pool, checklist anti-rug. Si ça échoue, inutile de regarder le graphique.",
        "**Contexte long** : unité 4 h ou 1 j, en ligne ou en log. Tendance haussière, baissière ou [[range]] ?",
        "**Niveaux** : trace les [[support]]s et résistances évidents, les sommets et creux récents.",
        "**Déclencheur** : descends en 15 min ou 1 h et attends un signal clair à ton niveau (figure de bougie clôturée, cassure avec volume).",
        "**Confirmation** : volume réel (pas de [[wash trading]]), indicateurs dans le même sens, pas de divergence contraire.",
        "**Plan écrit** : entrée, stop au point d'invalidation, objectifs sur les prochaines résistances, taille de position selon la règle du 1 %.",
      ] },
      { type: "callout", tone: "warn", text: "Pièges propres aux memecoins : historique de quelques heures (pas assez de bougies pour une figure fiable), trous dans le graphique quand personne ne trade, mèches créées par un seul ordre, et graphiques affichés sur une paire à liquidité minuscule." },
      { type: "callout", tone: "tip", text: "Si tu n'arrives pas à écrire en une phrase pourquoi tu entres et où ton idée devient fausse, tu n'as pas de trade : tu as une envie." },
    ],
    quiz: [
      { id: "q1", q: "Première étape avant d'analyser le graphique d'un memecoin ?", options: ["Chercher une figure", "Vérifier la sécurité (liquidité, holders, anti-rug)", "Tracer Fibonacci", "Lire les commentaires"], answer: 1, explain: "Un beau graphique ne protège pas d'un rug pull." },
      { id: "q2", q: "Dans quel ordre utiliser les unités de temps ?", options: ["Courte puis longue", "Longue pour le contexte, puis courte pour l'entrée", "Une seule suffit", "Peu importe"], answer: 1, explain: "Le contexte d'abord, le timing ensuite." },
    ],
  },
])

const plan = mod("intermediaire", "plan-de-trade", { title: "Le plan de trade", emoji: "🗺️", description: "Entrée, stop-loss, take-profit, taille de position, ratio risque/rendement." }, [
  {
    slug: "plan-avant-entree", title: "Tout décider avant d'acheter", minutes: 4,
    blocks: [
      { type: "p", text: "Un [[plan de trade]] répond à 4 questions **avant** d'appuyer sur « acheter ». Après, tes émotions décideront à ta place." },
      { type: "list", ordered: true, items: ["**Pourquoi j'entre ?** (support, cassure, narratif… écrit en une phrase)", "**Où je sors si j'ai tort ?** ([[stop-loss]])", "**Où je prends mes gains ?** ([[take-profit]], éventuellement en plusieurs fois)", "**Combien je mets ?** (taille calculée à partir du stop, voir leçon suivante)"] },
      { type: "callout", tone: "tip", text: "Si tu ne peux pas écrire ta raison d'entrée en une phrase, ce n'est pas un trade, c'est un pari. C'est pour ça que le compte démo l'exige." },
      { type: "example", title: "Plan écrit", text: "« Rebond sur le support 0,020 $ en 1 h, volume en hausse, liquidité 800 k$. Stop 0,0185 $ (−7,5 %). TP1 0,0235 $ (+17 %), TP2 0,027 $. Taille : 1 % de risque. »" },
    ],
    quiz: [
      { id: "q1", q: "Quand fixer son stop-loss ?", options: ["Après l'achat, si ça baisse", "Avant d'entrer", "Jamais", "Quand on est à −50 %"], answer: 1, explain: "Décidé avant, le stop est rationnel. Décidé pendant une chute, il est presque toujours repoussé." },
    ],
  },
  {
    slug: "taille-de-position", title: "La taille de position : la règle du 1 %", minutes: 5,
    blocks: [
      { type: "diagram", id: "position-size" },
      { type: "p", text: "La [[taille de position]] ne se choisit pas au feeling. On part de la perte maximale acceptable (souvent 1 % du capital) et de la distance au stop." },
      { type: "example", title: "Calcul", text: "Capital 1 000 $. Risque 1 % = 10 $. Stop à −8 % du prix d'entrée. Taille = 10 $ ÷ 0,08 = 125 $. Si le stop est touché, tu perds environ 10 $ (+ frais et slippage)." },
      { type: "list", items: ["Stop serré → position plus grosse possible.", "Stop large → position plus petite.", "Au-delà de 10 % du capital sur un seul memecoin, un seul rug peut détruire ton compte."] },
      { type: "callout", tone: "warn", text: "Le stop-loss ne protège pas d'un rug instantané ou d'un honeypot : le prix peut sauter ton stop. C'est pour ça que la taille doit rester petite même avec un stop." },
    ],
    quiz: [
      { id: "q1", q: "Capital 2 000 $, risque 1 %, stop à −10 %. Taille ?", options: ["20 $", "200 $", "1 000 $", "2 000 $"], answer: 1, explain: "20 $ de risque ÷ 0,10 = 200 $." },
      { id: "q2", q: "Pourquoi garder une petite taille même avec un stop ?", options: ["Pour payer moins d'impôts", "Parce qu'un rug peut sauter le stop", "Parce que c'est obligatoire", "Pour avoir plus de positions"], answer: 1, explain: "Lors d'un effondrement brutal, ton ordre s'exécute bien plus bas que ton stop." },
    ],
  },
  {
    slug: "risque-rendement", title: "Le ratio risque/rendement", minutes: 4,
    blocks: [
      { type: "diagram", id: "risk-reward" },
      { type: "p", text: "Le [[ratio risque/rendement|risk-reward]] compare ce que tu risques (entrée → stop) à ce que tu vises (entrée → objectif). 1:2 = tu risques 1 pour viser 2." },
      { type: "list", items: ["Avec un ratio 1:2, tu peux avoir tort 6 fois sur 10 et rester à l'équilibre (hors frais).", "Avec un ratio 1:0,5, il faut avoir raison plus de 2 fois sur 3.", "Un objectif irréaliste (x10) ne rend pas un trade bon : il doit être plausible au vu des résistances."] },
      { type: "callout", tone: "tip", text: "Le ticket du compte démo calcule ce ratio pour toi. Sous 1:1,5, demande-toi si le trade vaut vraiment le coup." },
    ],
    quiz: [
      { id: "q1", q: "Entrée 1 $, stop 0,90 $, objectif 1,30 $. Ratio ?", options: ["1:1", "1:2", "1:3", "3:1"], answer: 2, explain: "Risque 0,10, objectif 0,30 : 1:3." },
      { id: "q2", q: "Avec un ratio 1:2 et 40 % de trades gagnants…", options: ["Tu perds forcément", "Tu es environ à l'équilibre avant frais", "Tu doubles ton capital", "Impossible à dire"], answer: 1, explain: "0,4 × 2 − 0,6 × 1 = +0,2 R par trade avant frais : proche de l'équilibre, un peu positif." },
    ],
  },
])

const psycho = mod("intermediaire", "psychologie", { title: "Psychologie du trader", emoji: "🧠", description: "FOMO, revenge trading, excès de confiance : tes pires ennemis." }, [
  {
    slug: "fomo", title: "Le FOMO", minutes: 3,
    blocks: [
      { type: "p", text: "Le [[FOMO]] (peur de rater) te pousse à acheter **après** une grosse hausse, parce que « tout le monde gagne ». C'est souvent le moment où les premiers acheteurs revendent." },
      { type: "list", items: ["Signes : tu achètes sans plan, tu augmentes la taille, tu te dis « juste cette fois ».", "Antidote : une règle écrite (« pas d'achat après +50 % en 1 h »), et l'obligation d'écrire ta raison."] },
      { type: "callout", tone: "tip", text: "Rater un trade ne coûte rien. Entrer au sommet d'un pump coûte souvent très cher." },
    ],
    quiz: [
      { id: "q1", q: "Un token fait +300 % en 2 h, ton groupe s'enflamme. Réaction saine ?", options: ["Acheter vite avant que ça monte encore", "Appliquer ta checklist et ton plan, ou passer ton tour", "Mettre la moitié de ton capital", "Emprunter pour acheter plus"], answer: 1, explain: "L'excitation collective est exactement le contexte où le FOMO fait le plus de dégâts." },
    ],
  },
  {
    slug: "revenge-trading", title: "Revenge trading et excès de confiance", minutes: 4,
    blocks: [
      { type: "p", text: "Le [[revenge trading]], c'est vouloir « se refaire » tout de suite après une perte : on reprend une position plus grosse, sans plan. C'est la spirale classique qui vide un compte." },
      { type: "list", items: ["Après une perte : pause obligatoire (30 min, une journée).", "Limite de perte quotidienne : par exemple 3 % du capital, puis tu arrêtes pour la journée.", "Après une série gagnante : méfie-toi de l'excès de confiance, garde la même taille."] },
      { type: "diagram", id: "drawdown", caption: "Plus la perte est grosse, plus il faut gagner pour revenir." },
      { type: "callout", tone: "danger", text: "−50 % demande +100 % pour revenir à zéro. −90 % demande +900 %. Protéger le capital passe avant tout." },
    ],
    quiz: [
      { id: "q1", q: "Tu viens de perdre 5 % sur un trade. Meilleure action ?", options: ["Doubler la mise pour te refaire", "Faire une pause et relire ton journal", "Acheter le token le plus volatil", "Désactiver tes stops"], answer: 1, explain: "Le revenge trading transforme une petite perte en grosse perte." },
      { id: "q2", q: "Après −50 %, combien faut-il pour revenir au capital de départ ?", options: ["+50 %", "+75 %", "+100 %", "+150 %"], answer: 2, explain: "De 50 à 100, il faut doubler : +100 %." },
    ],
  },
])

const dexscreener = mod("intermediaire", "lire-dexscreener", { title: "Lire une page DexScreener", emoji: "🔍", description: "Holders, liquidité lockée, âge du pool, transactions." }, [
  {
    slug: "lecture-page-token", title: "Les chiffres qui comptent", minutes: 5,
    blocks: [
      { type: "p", text: "Une page de paire (DexScreener, GeckoTerminal, Birdeye…) affiche beaucoup de chiffres. Voici l'ordre dans lequel les lire." },
      { type: "list", ordered: true, items: ["**Adresse du contrat** : est-ce la bonne ? (comparée au site ou au compte officiel)", "**Âge du pool** : quelques heures = risque maximal.", "**[[Liquidité]]** : sous 20 k$, le moindre ordre bouge le prix et un rug est facile.", "**Ratio market cap / liquidité** : une market cap 100× supérieure à la liquidité est fragile.", "**Achats vs ventes** : presque aucune vente = possible [[honeypot]].", "**Volume vs transactions** : gros volume avec peu de transactions = suspect."] },
      { type: "callout", tone: "warn", text: "Les tokens « boostés » ou mis en avant sur ces sites ont souvent **payé** pour cette visibilité. Ce n'est ni un audit ni une recommandation." },
    ],
    quiz: [
      { id: "q1", q: "Un token « trending » avec un badge boost, c'est…", options: ["Un token vérifié", "Souvent une mise en avant payante", "Un token sans risque", "Un airdrop officiel"], answer: 1, explain: "Les boosts sont des espaces publicitaires achetés." },
      { id: "q2", q: "Pool créé il y a 2 h, liquidité 8 k$, MC 900 k$. Lecture ?", options: ["Très solide", "Très fragile : jeune pool, liquidité minuscule", "Parfait pour mettre 50 % du capital", "Impossible à analyser"], answer: 1, explain: "Liquidité minuscule face à la market cap et pool très récent : profil à très haut risque." },
    ],
  },
  {
    slug: "holders-liquidite", title: "Holders et liquidité verrouillée", minutes: 5,
    blocks: [
      { type: "diagram", id: "holders" },
      { type: "p", text: "La répartition des [[holders]] dit qui peut faire tomber le prix. Si 10 wallets détiennent 60 % de la supply (hors pool de liquidité), ils contrôlent le token." },
      { type: "list", items: ["Exclure du calcul l'adresse du pool et les adresses de burn.", "Repérer les wallets liés (même source de financement, achats dans le même bloc).", "Liquidité **brûlée** ([[LP burn]]) : personne ne peut la retirer.", "Liquidité **verrouillée** ([[lock de liquidité|liquidity-lock]]) : retirable à la date de fin du lock. Vérifie la date."] },
      { type: "callout", tone: "danger", text: "LP brûlée ne veut pas dire « pas de rug » : les gros holders peuvent toujours vendre leurs tokens et écraser le prix." },
    ],
    quiz: [
      { id: "q1", q: "Liquidité lockée jusqu'à demain. C'est…", options: ["Très rassurant", "Peu protecteur : elle pourra être retirée demain", "Équivalent à une LP brûlée", "Une garantie de hausse"], answer: 1, explain: "Un lock court ne protège que jusqu'à sa date de fin." },
      { id: "q2", q: "Dans le top holders, que faut-il exclure du calcul ?", options: ["Le pool de liquidité et les adresses de burn", "Les petits holders", "Le dev", "Rien"], answer: 0, explain: "Le pool et le burn ne sont pas des vendeurs potentiels comme les autres." },
    ],
  },
])

export const intermediaire: LevelCourse = {
  level: "intermediaire",
  title: "Intermédiaire",
  tagline: "Analyser un graphique, construire un plan, maîtriser ses émotions.",
  modules: [graphiques, indicateurs, analyse, plan, psycho, dexscreener],
  examSize: 20,
  examBank: [
    { id: "e1", q: "Une bougie contient…", options: ["Ouverture, plus haut, plus bas, clôture", "Le nombre de holders", "La liquidité", "Le prix moyen du jour seulement"], answer: 0, explain: "OHLC : open, high, low, close." },
    { id: "e2", q: "Pour le contexte général, on regarde d'abord…", options: ["Le 1 min", "Une unité longue (4 h, 1 j)", "Le carnet d'ordres", "Les commentaires"], answer: 1, explain: "Le long terme donne la structure ; le court terme affine l'entrée." },
    { id: "e3", q: "Un support est…", options: ["Une zone de rebonds répétés", "Un service client", "Un niveau garanti", "Le prix de lancement"], answer: 0, explain: "Zone où les acheteurs sont intervenus plusieurs fois." },
    { id: "e4", q: "Où placer un stop après un achat sur support ?", options: ["Sous la zone de support", "Au-dessus du prix", "À −90 %", "Pas de stop"], answer: 0, explain: "La cassure du support invalide la raison d'entrée." },
    { id: "e5", q: "Hausse forte avec volume qui s'effondre :", options: ["Signal d'essoufflement possible", "Confirmation parfaite", "Rug pull certain", "Rien à voir"], answer: 0, explain: "Moins d'acheteurs pour soutenir la hausse." },
    { id: "e6", q: "Le wash trading sert à…", options: ["Gonfler artificiellement le volume", "Laver un wallet", "Réduire les frais", "Brûler la liquidité"], answer: 0, explain: "Faux volume pour attirer l'attention." },
    { id: "e7", q: "RSI au-dessus de 70 :", options: ["Vente obligatoire", "Surachat, sans garantie de baisse", "Token sûr", "Liquidité verrouillée"], answer: 1, explain: "Le RSI peut rester élevé longtemps en euphorie." },
    { id: "e8", q: "Limite principale des indicateurs ?", options: ["Ils sont calculés sur le prix passé et ignorent holders/liquidité", "Ils sont payants", "Ils sont illégaux", "Ils ne marchent que sur Bitcoin"], answer: 0, explain: "Ils ne voient ni le dev qui vend ni la liquidité qui disparaît." },
    { id: "e9", q: "Capital 1 000 $, risque 1 %, stop −5 %. Taille ?", options: ["50 $", "100 $", "200 $", "500 $"], answer: 2, explain: "10 $ ÷ 0,05 = 200 $." },
    { id: "e10", q: "Capital 500 $, risque 2 %, stop −20 %. Taille ?", options: ["10 $", "50 $", "100 $", "250 $"], answer: 1, explain: "10 $ ÷ 0,20 = 50 $." },
    { id: "e11", q: "Entrée 2 $, stop 1,80 $, objectif 2,60 $ :", options: ["1:1", "1:2", "1:3", "1:4"], answer: 2, explain: "Risque 0,20, gain visé 0,60." },
    { id: "e12", q: "Le plan de trade se décide…", options: ["Avant l'entrée", "Après la première baisse", "Quand on est en gain", "Jamais"], answer: 0, explain: "Avant, la décision est rationnelle." },
    { id: "e13", q: "Le FOMO pousse à…", options: ["Acheter après une forte hausse sans plan", "Placer des stops", "Réduire sa taille", "Tenir un journal"], answer: 0, explain: "Peur de rater = achats impulsifs, souvent au sommet." },
    { id: "e14", q: "Revenge trading :", options: ["Reprendre vite une grosse position pour se refaire", "Vendre au take-profit", "Analyser ses erreurs", "Faire une pause"], answer: 0, explain: "La spirale classique de destruction d'un compte." },
    { id: "e15", q: "Après −80 %, gain nécessaire pour revenir ?", options: ["+80 %", "+160 %", "+400 %", "+800 %"], answer: 2, explain: "De 20 à 100 : ×5, soit +400 %." },
    { id: "e16", q: "Une limite de perte quotidienne sert à…", options: ["Arrêter de trader après une mauvaise série", "Payer moins de frais", "Augmenter la taille", "Éviter le KYC"], answer: 0, explain: "Elle coupe la spirale émotionnelle." },
    { id: "e17", q: "Badge « boost » sur une page de token :", options: ["Audit de sécurité", "Mise en avant souvent payée", "Garantie de liquidité", "Token officiel de Solana"], answer: 1, explain: "C'est de la publicité." },
    { id: "e18", q: "Presque uniquement des achats, aucune vente :", options: ["Demande énorme, foncer", "Possible honeypot", "Signal d'audit", "Normal pour un nouveau token"], answer: 1, explain: "Si personne ne vend, peut-être que personne ne peut vendre." },
    { id: "e19", q: "Liquidité brûlée : que reste-t-il comme risque ?", options: ["Aucun", "Les gros holders peuvent vendre et écraser le prix", "Le dev peut retirer la liquidité", "Le token disparaît"], answer: 1, explain: "Le burn protège la liquidité, pas le prix." },
    { id: "e20", q: "Lock de liquidité de 7 jours :", options: ["Protection longue", "Protection seulement 7 jours", "Équivalent au burn", "Obligatoire sur Solana"], answer: 1, explain: "À la fin du lock, la liquidité peut être retirée." },
    { id: "e21", q: "Ratio market cap / liquidité très élevé :", options: ["Token solide", "Prix fragile : peu de liquidité pour beaucoup de valeur affichée", "Aucune importance", "Signe d'audit"], answer: 1, explain: "Une vente moyenne suffit à faire chuter le prix." },
    { id: "e22", q: "Pourquoi écrire sa raison d'entrée ?", options: ["Pour forcer un raisonnement et pouvoir l'analyser après", "Pour les impôts", "C'est inutile", "Pour la blockchain"], answer: 0, explain: "C'est la base du journal de trade." },
    { id: "e23", q: "Un support cassé devient souvent…", options: ["Une résistance", "Un airdrop", "Un honeypot", "Une moyenne mobile"], answer: 0, explain: "Les acheteurs piégés revendent à leur prix d'entrée." },
    { id: "e24", q: "Un stop-loss protège-t-il d'un rug instantané ?", options: ["Oui, totalement", "Non : le prix peut sauter le stop", "Oui, sur Solana", "Seulement la nuit"], answer: 1, explain: "Lors d'un effondrement, l'exécution se fait bien plus bas." },
    { id: "e25", q: "Ratio 1:1 avec 45 % de réussite :", options: ["Perdant à long terme (surtout avec les frais)", "Gagnant", "Neutre exactement", "Dépend du logo"], answer: 0, explain: "0,45 − 0,55 = −0,1 R par trade, frais en plus." },
    { id: "e26", q: "Un graphique en ligne relie…", options: ["Les prix de clôture", "Les plus hauts", "Les volumes", "Les holders"], answer: 0, explain: "Il cache les mèches de chaque période." },
    { id: "e27", q: "Heikin Ashi et Renko servent surtout à…", options: ["Lisser le bruit pour lire la tendance", "Lire le prix exact", "Vérifier la liquidité", "Détecter un honeypot"], answer: 0, explain: "Ils ne montrent pas les prix réels du marché." },
    { id: "e28", q: "Sur une échelle log, un même écart vertical représente…", options: ["Le même montant en $", "Le même pourcentage", "Le même volume", "Le même nombre de bougies"], answer: 1, explain: "D'où son intérêt pour les mouvements ×10 ou ×100." },
    { id: "e29", q: "Une longue mèche basse et un petit corps en haut, sur un support :", options: ["Un marteau", "Un doji", "Une étoile filante", "Un avalement baissier"], answer: 0, explain: "Les vendeurs ont été repoussés." },
    { id: "e30", q: "Une tête-épaules est validée par…", options: ["La cassure de la ligne de cou", "Le troisième sommet", "Un tweet", "Le RSI à 50"], answer: 0, explain: "Avant la cassure, rien n'est confirmé." },
    { id: "e31", q: "Prix plus bas, RSI plus haut :", options: ["Divergence haussière", "Divergence baissière", "Fakeout", "Wash trading"], answer: 0, explain: "La baisse perd de sa force." },
    { id: "e32", q: "Hausse de 0,02 $ à 0,06 $. Retracement de 50 % ?", options: ["0,03 $", "0,04 $", "0,05 $", "0,02 $"], answer: 1, explain: "0,06 − 0,5 × 0,04 = 0,04 $." },
    { id: "e33", q: "Une figure de bougie est fiable…", options: ["Dès qu'elle apparaît", "Après clôture et à un niveau clé", "Sur un token de 10 minutes", "Si elle est verte"], answer: 1, explain: "Hors niveau clé et avant clôture, elle ne dit presque rien." },
  ],
}
