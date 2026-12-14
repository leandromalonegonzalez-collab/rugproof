import type { LevelCourse } from "../types"
import { mod } from "../types"

const onchain = mod("expert", "analyse-on-chain", { title: "Analyse on-chain", emoji: "🛰️", description: "Distribution des holders, wallets du dev, snipers et bundles." }, [
  {
    slug: "distribution-holders", title: "Lire la distribution des holders", minutes: 5,
    blocks: [
      { type: "diagram", id: "holders" },
      { type: "p", text: "Tout est public sur la blockchain : avec un explorer (Solscan, Etherscan, Basescan) ou un outil d'analyse, tu peux voir qui détient quoi et d'où viennent les fonds." },
      { type: "list", items: ["**Concentration** : part du top 10 et du top 20 hors pool et burn.", "**Clusters** : plusieurs wallets financés par la même source = un seul acteur.", "**Évolution** : le nombre de holders monte-t-il avec le prix, ou le prix monte-t-il avec quelques wallets seulement ?", "**Wallets frais** : beaucoup de wallets créés le jour même et financés juste avant l'achat = suspect."] },
      { type: "callout", tone: "warn", text: "Le nombre de holders se truque facilement : distribuer des miettes à des milliers d'adresses coûte peu sur Solana. Regarde la répartition, pas le total." },
    ],
    quiz: [
      { id: "q1", q: "5 wallets du top 10 ont été financés par la même adresse 1 h avant le lancement. Lecture ?", options: ["Coïncidence", "Probable cluster contrôlé par un seul acteur", "Signe d'audit", "Airdrop officiel"], answer: 1, explain: "Même source de financement + timing = très probablement le même acteur." },
      { id: "q2", q: "20 000 holders affichés. C'est rassurant ?", options: ["Oui, toujours", "Pas forcément : le nombre se gonfle facilement, il faut voir la répartition", "Oui si c'est sur Solana", "Oui si le prix monte"], answer: 1, explain: "Des milliers d'adresses avec des montants ridicules ne changent rien à la concentration." },
    ],
  },
  {
    slug: "dev-snipers-bundles", title: "Dev wallets, snipers et bundles", minutes: 5,
    blocks: [
      { type: "p", text: "Les premières secondes d'un token racontent souvent sa fin." },
      { type: "list", items: ["**[[Dev wallet|wallet-du-dev]]** : l'adresse qui a créé le token. Combien a-t-elle gardé ? A-t-elle déjà vendu ? A-t-elle lancé d'autres tokens morts ?", "**[[Snipers|sniper]]** : bots qui achètent dans les tout premiers blocs pour revendre sur les acheteurs suivants.", "**[[Bundle]]** : achats groupés dans la même transaction ou le même bloc que la création, souvent par le dev lui-même via plusieurs wallets pour cacher sa part."] },
      { type: "example", title: "Schéma typique", text: "Création du token → dans le même bloc, 20 wallets achètent 50 % de la supply → le prix grimpe, des influenceurs postent → les 20 wallets vendent en quelques minutes. Le graphique dessine une aiguille puis s'effondre." },
      { type: "callout", tone: "danger", text: "Un historique de dev avec plusieurs tokens abandonnés est un signal rouge majeur, même si le token actuel « a l'air différent »." },
    ],
    quiz: [
      { id: "q1", q: "Un bundle au lancement sert souvent à…", options: ["Cacher la part réelle du dev ou d'un groupe", "Brûler la liquidité", "Payer les frais réseau", "Auditer le contrat"], answer: 0, explain: "La supply est répartie sur plusieurs wallets pour paraître décentralisée." },
      { id: "q2", q: "Le wallet du dev a lancé 12 tokens, tous morts en 24 h. Tu…", options: ["Achètes, il a de l'expérience", "Passes ton tour", "Mets 30 % du capital", "Attends le prochain pump"], answer: 1, explain: "Un historique de rugs est la meilleure prédiction du suivant." },
    ],
  },
])

const launchpads = mod("expert", "launchpads", { title: "Bonding curves et launchpads", emoji: "🚀", description: "Comment naissent les memecoins sur Solana, et pourquoi la plupart meurent." }, [
  {
    slug: "bonding-curve", title: "La bonding curve", minutes: 5,
    blocks: [
      { type: "diagram", id: "bonding-curve" },
      { type: "p", text: "Sur un launchpad (Pump.fun et ses concurrents), un token démarre sur une [[bonding curve]] : le prix est fixé par une formule qui monte à chaque achat et descend à chaque vente. Pas besoin de pool au départ." },
      { type: "list", items: ["Les premiers acheteurs paient très peu ; chaque achat suivant coûte plus cher.", "Quand la courbe est complétée (seuil fixé par le launchpad), le token **migre** vers un pool de DEX classique.", "Les règles exactes (seuils, frais, DEX de destination) changent selon les plateformes et dans le temps : vérifie-les sur la doc officielle du launchpad."] },
      { type: "callout", tone: "warn", text: "La très grande majorité des tokens lancés sur un launchpad ne terminent jamais leur courbe. Et beaucoup de ceux qui migrent s'effondrent juste après, quand les premiers acheteurs encaissent." },
    ],
    quiz: [
      { id: "q1", q: "Sur une bonding curve, chaque achat…", options: ["Fait monter le prix selon une formule", "Ne change pas le prix", "Est remboursé", "Bloque les ventes"], answer: 0, explain: "Le prix est une fonction de la quantité déjà achetée." },
      { id: "q2", q: "Après la migration vers un DEX, le prix…", options: ["Est garanti", "Peut chuter fortement si les premiers acheteurs vendent", "Ne peut que monter", "Est gelé"], answer: 1, explain: "La migration est souvent un moment de prise de bénéfices massive." },
    ],
  },
  {
    slug: "cycle-de-vie", title: "Cycle de vie d'un memecoin", minutes: 4,
    blocks: [
      { type: "list", ordered: true, items: ["**Lancement** : snipers, bundles, volatilité extrême.", "**Découverte** : premiers posts, premiers « callers ».", "**Euphorie** : influenceurs, trending, FOMO maximal.", "**Distribution** : les premiers vendent sur les nouveaux.", "**Déclin** : liquidité qui fond, volume qui disparaît. Pour la plupart des tokens, c'est la fin."] },
      { type: "diagram", id: "pump-dump" },
      { type: "callout", tone: "tip", text: "Demande-toi toujours à quelle phase tu achètes, et à qui tu revendras. Si la réponse est « à quelqu'un de plus optimiste que moi pendant l'euphorie », tu joues à la chaise musicale." },
    ],
    quiz: [
      { id: "q1", q: "À quelle phase les premiers acheteurs revendent-ils massivement ?", options: ["Lancement", "Distribution, pendant ou après l'euphorie", "Jamais", "Avant le lancement"], answer: 1, explain: "Ils ont besoin d'acheteurs nombreux pour sortir : l'euphorie les leur fournit." },
    ],
  },
])

const narratifs = mod("expert", "narratifs", { title: "Narratifs et cycles", emoji: "🌊", description: "Pourquoi certaines thématiques explosent puis disparaissent." }, [
  {
    slug: "cycles-de-narratifs", title: "Les cycles de narratifs", minutes: 4,
    blocks: [
      { type: "p", text: "Un [[narratif]] est une histoire qui attire l'attention : animaux, IA, politique, célébrités, actualité. Les capitaux tournent d'un narratif à l'autre, de plus en plus vite." },
      { type: "list", items: ["Le premier token d'un narratif attire souvent le plus d'attention ; les copies arrivent ensuite, de plus en plus risquées.", "Quand un narratif fait la une des médias grand public, il est souvent déjà tard.", "Les tokens liés à l'actualité (événement, personnalité) peuvent perdre toute valeur en un tweet."] },
      { type: "callout", tone: "danger", text: "Les tokens qui utilisent le nom d'une célébrité ou d'une marque sans lien officiel sont des cibles fréquentes d'arnaques et de problèmes juridiques. Un nom connu n'est pas une caution." },
    ],
    quiz: [
      { id: "q1", q: "Le 15e token copiant un narratif à la mode est…", options: ["Le plus sûr", "Généralement plus risqué que l'original", "Garanti de suivre l'original", "Audité"], answer: 1, explain: "Les copies tardives captent les derniers acheteurs." },
      { id: "q2", q: "Un narratif à la une des médias grand public, c'est souvent…", options: ["Le tout début", "Une phase avancée du cycle", "Une garantie de hausse", "Sans importance"], answer: 1, explain: "L'arrivée du grand public coïncide souvent avec la distribution." },
    ],
  },
])

const portefeuille = mod("expert", "gestion-portefeuille", { title: "Gestion de portefeuille et journal", emoji: "🗂️", description: "Allocation, exposition maximale, journal de trading." }, [
  {
    slug: "allocation", title: "Allocation et exposition", minutes: 5,
    blocks: [
      { type: "p", text: "Le trading de memecoins, s'il existe dans ta vie financière, doit rester une **petite part** d'argent que tu peux perdre entièrement sans conséquence." },
      { type: "list", items: ["Exposition totale aux memecoins : une limite fixe, décidée à froid.", "Par position : risque de 0,5 à 2 % du capital de trading.", "Pas plus de 3 à 5 positions ouvertes : au-delà, tu ne les surveilles plus.", "Positions corrélées (même narratif) = un seul gros pari, pas plusieurs petits."] },
      { type: "callout", tone: "danger", text: "Jamais d'argent emprunté, jamais l'épargne de précaution, jamais l'argent du loyer. Ce n'est pas une règle de trading, c'est une règle de vie." },
      { type: "p", text: "Ce contenu est éducatif et ne constitue pas un conseil en investissement personnalisé." },
    ],
    quiz: [
      { id: "q1", q: "4 positions sur 4 tokens du même narratif « IA » :", options: ["Bien diversifié", "Un seul gros pari corrélé", "Sans risque", "Obligatoire"], answer: 1, explain: "Si le narratif se retourne, les 4 tombent ensemble." },
    ],
  },
  {
    slug: "journal-de-trading", title: "Tenir un journal qui sert vraiment", minutes: 4,
    blocks: [
      { type: "p", text: "Le [[journal de trading]] transforme tes trades en données. Sans lui, tu te souviens des gains et tu oublies les erreurs." },
      { type: "list", items: ["Avant : raison d'entrée, stop, objectif, taille, état émotionnel.", "Après : résultat, respect du plan (oui/non), leçon en une phrase.", "Chaque semaine : relire, repérer les erreurs qui reviennent, écrire une règle pour les éviter."] },
      { type: "example", title: "Leçon utile", text: "« 4 de mes 5 plus grosses pertes viennent d'achats après +100 % en moins d'1 h. Nouvelle règle : je n'achète jamais un token qui a fait +100 % dans l'heure. »" },
    ],
    quiz: [
      { id: "q1", q: "La partie la plus utile d'un journal ?", options: ["Les captures de gains", "La leçon et le respect du plan", "Le nom du token", "L'heure exacte"], answer: 1, explain: "Ce sont les erreurs répétées qui coûtent le plus, et le journal sert à les voir." },
    ],
  },
])

const stats = mod("expert", "statistiques", { title: "Statistiques de performance", emoji: "📊", description: "Winrate, espérance, drawdown : mesurer au lieu de ressentir." }, [
  {
    slug: "winrate-esperance", title: "Winrate et espérance", minutes: 5,
    blocks: [
      { type: "p", text: "Le [[winrate]] seul ne veut rien dire. Ce qui compte, c'est l'[[espérance]] : ce que tu gagnes ou perds **en moyenne par trade**." },
      { type: "example", title: "Formule", text: "Espérance = (winrate × gain moyen) − ((1 − winrate) × perte moyenne). Exemple : 35 % × 60 $ − 65 % × 25 $ = 21 − 16,25 = +4,75 $ par trade (avant frais)." },
      { type: "list", items: ["Un winrate de 80 % avec de rares pertes énormes peut avoir une espérance négative.", "Il faut **beaucoup** de trades (50, 100+) avant que les stats veuillent dire quelque chose.", "Les frais et le slippage réduisent l'espérance à chaque trade : plus tu trades souvent, plus ils pèsent."] },
      { type: "callout", tone: "tip", text: "Tes stats sont calculées en direct dans le compte démo. Vise d'abord 100 % d'entrées avec stop, avant de regarder le PnL." },
    ],
    quiz: [
      { id: "q1", q: "Winrate 80 %, gain moyen 10 $, perte moyenne 60 $. Espérance ?", options: ["+8 $", "−4 $", "+2 $", "0 $"], answer: 1, explain: "0,8 × 10 − 0,2 × 60 = 8 − 12 = −4 $ par trade." },
      { id: "q2", q: "Après 6 trades, ton winrate est de 83 %. Conclusion ?", options: ["Stratégie prouvée", "Échantillon trop petit pour conclure", "Il faut augmenter la taille", "Tu peux quitter ton travail"], answer: 1, explain: "6 trades, c'est du bruit statistique." },
    ],
  },
  {
    slug: "drawdown", title: "Le drawdown", minutes: 4,
    blocks: [
      { type: "diagram", id: "drawdown" },
      { type: "p", text: "Le [[drawdown]] est la baisse entre un sommet de ton capital et le creux suivant. Le **drawdown maximum** mesure la pire période que tu as traversée." },
      { type: "list", items: ["Il mesure le risque **réellement vécu**, pas celui que tu croyais prendre.", "Fixe-toi un drawdown maximum (par exemple 15 %) : au-delà, tu arrêtes et tu analyses.", "Un bon PnL obtenu avec un drawdown de 60 % est une stratégie dangereuse qui a eu de la chance."] },
    ],
    quiz: [
      { id: "q1", q: "Capital : 1 000 → 1 400 → 980 → 1 200. Drawdown max ?", options: ["2 %", "20 %", "30 %", "40 %"], answer: 2, explain: "De 1 400 à 980 : −420 / 1 400 = −30 %." },
    ],
  },
])

export const expert: LevelCourse = {
  level: "expert",
  title: "Expert",
  tagline: "Analyse on-chain, launchpads, narratifs et statistiques de performance.",
  modules: [onchain, launchpads, narratifs, portefeuille, stats],
  examSize: 20,
  examBank: [
    { id: "e1", q: "Pour mesurer la concentration, on exclut…", options: ["Le pool de liquidité et le burn", "Les petits holders", "Le top 10", "Rien"], answer: 0, explain: "Ce ne sont pas des vendeurs potentiels classiques." },
    { id: "e2", q: "Plusieurs wallets financés par la même source :", options: ["Probable cluster d'un seul acteur", "Hasard", "Preuve d'audit", "Airdrop"], answer: 0, explain: "Même financement = même contrôle probable." },
    { id: "e3", q: "Le nombre de holders est un indicateur…", options: ["Fiable seul", "Facile à gonfler, à croiser avec la répartition", "Impossible à truquer", "Inutile toujours"], answer: 1, explain: "Distribuer des miettes coûte peu." },
    { id: "e4", q: "Un sniper est…", options: ["Un bot qui achète dans les premiers blocs", "Un auditeur", "Un influenceur", "Un validateur"], answer: 0, explain: "Il revend ensuite sur les acheteurs suivants." },
    { id: "e5", q: "Un bundle au lancement :", options: ["Achats groupés au même bloc que la création", "Une vente de liquidité", "Un lock", "Un airdrop officiel"], answer: 0, explain: "Souvent utilisé pour cacher la part du dev." },
    { id: "e6", q: "Historique de 10 tokens morts pour le même dev :", options: ["Signal rouge majeur", "Expérience rassurante", "Neutre", "Obligation légale"], answer: 0, explain: "Le passé du dev prédit souvent la suite." },
    { id: "e7", q: "Sur une bonding curve, le prix dépend…", options: ["De la quantité déjà achetée selon une formule", "D'un carnet d'ordres", "Du dev à la main", "De Bitcoin uniquement"], answer: 0, explain: "C'est une courbe de prix déterministe." },
    { id: "e8", q: "La plupart des tokens de launchpad…", options: ["Ne terminent jamais leur courbe", "Font x100", "Sont audités", "Migrent tous"], answer: 0, explain: "Une petite minorité atteint la migration." },
    { id: "e9", q: "Juste après la migration :", options: ["Risque de forte vente des premiers acheteurs", "Hausse garantie", "Prix gelé", "Aucune volatilité"], answer: 0, explain: "C'est souvent un moment de distribution." },
    { id: "e10", q: "Les règles d'un launchpad (seuils, frais) :", options: ["Fixes pour toujours", "Peuvent changer : vérifier la doc officielle", "Secrètes", "Identiques partout"], answer: 1, explain: "Les plateformes modifient leurs paramètres." },
    { id: "e11", q: "Phase où le FOMO est maximal :", options: ["Euphorie", "Lancement", "Déclin", "Avant la création"], answer: 0, explain: "C'est aussi là que les premiers vendent." },
    { id: "e12", q: "Copies tardives d'un narratif :", options: ["Plus risquées que l'original", "Plus sûres", "Garanties", "Auditées"], answer: 0, explain: "Elles visent les derniers entrants." },
    { id: "e13", q: "Token utilisant le nom d'une célébrité sans lien officiel :", options: ["Caution de sérieux", "Risque élevé d'arnaque", "Garanti par la célébrité", "Interdit de baisser"], answer: 1, explain: "Le nom n'engage personne." },
    { id: "e14", q: "Positions sur 4 tokens du même narratif :", options: ["Diversification", "Exposition corrélée = un gros pari", "Sans risque", "Hedge parfait"], answer: 1, explain: "Ils montent et tombent ensemble." },
    { id: "e15", q: "Argent à ne jamais utiliser pour trader des memecoins :", options: ["Épargne de précaution et argent emprunté", "Argent qu'on peut perdre", "Petit budget dédié", "Argent fictif"], answer: 0, explain: "La perte totale est un scénario réaliste." },
    { id: "e16", q: "Risque par position recommandé dans le cours :", options: ["0,5 à 2 % du capital de trading", "25 %", "50 %", "100 %"], answer: 0, explain: "Pour survivre à une série de pertes." },
    { id: "e17", q: "Espérance = ?", options: ["Winrate × gain moyen − (1 − winrate) × perte moyenne", "Gain total ÷ 2", "Nombre de trades × frais", "Winrate seul"], answer: 0, explain: "Résultat moyen par trade." },
    { id: "e18", q: "Winrate 30 %, gain moyen 100 $, perte moyenne 30 $ :", options: ["Espérance +9 $", "Espérance −9 $", "0 $", "+30 $"], answer: 0, explain: "0,3 × 100 − 0,7 × 30 = 30 − 21 = +9 $." },
    { id: "e19", q: "Combien de trades pour juger une stratégie ?", options: ["5", "Au moins plusieurs dizaines, idéalement 100+", "1", "Aucun"], answer: 1, explain: "Les petits échantillons sont dominés par le hasard." },
    { id: "e20", q: "Capital 2 000 → 2 500 → 1 750. Drawdown max ?", options: ["12,5 %", "25 %", "30 %", "50 %"], answer: 2, explain: "750 / 2 500 = 30 %." },
    { id: "e21", q: "Un drawdown max fixé à l'avance sert à…", options: ["S'arrêter et analyser quand il est atteint", "Augmenter la taille", "Ignorer les pertes", "Payer moins de frais"], answer: 0, explain: "Un coupe-circuit pour limiter les dégâts." },
    { id: "e22", q: "Les frais et le slippage…", options: ["Réduisent l'espérance à chaque trade", "N'ont pas d'effet", "Augmentent les gains", "Ne concernent que les CEX"], answer: 0, explain: "Plus on trade souvent, plus ils pèsent." },
    { id: "e23", q: "Partie la plus utile du journal :", options: ["Leçon et respect du plan", "Captures de gains", "Nom du token", "Couleur du graphique"], answer: 0, explain: "C'est là qu'apparaissent les erreurs répétées." },
    { id: "e24", q: "Beaucoup de wallets créés le jour même et financés juste avant l'achat :", options: ["Activité suspecte", "Adoption organique garantie", "Audit", "Normal et rassurant"], answer: 0, explain: "Typique d'achats coordonnés." },
    { id: "e25", q: "PnL +80 % avec drawdown de 65 % :", options: ["Stratégie robuste", "Stratégie dangereuse qui a eu de la chance", "Parfait", "Sans risque"], answer: 1, explain: "Le risque vécu était énorme." },
  ],
}
