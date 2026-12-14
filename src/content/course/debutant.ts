import type { LevelCourse } from "../types"
import { mod } from "../types"

const bases = mod("debutant", "bases", { title: "Les bases de la crypto", emoji: "🧱", description: "Blockchain, wallet, seed phrase, CEX vs DEX, réseaux." }, [
  {
    slug: "crypto-blockchain", title: "Crypto et blockchain en 3 minutes", minutes: 3,
    blocks: [
      { type: "p", text: "Une [[crypto|crypto-monnaie]] est une monnaie numérique. Elle n'existe pas dans une banque mais sur une [[blockchain]] : un grand registre public, copié sur des milliers d'ordinateurs." },
      { type: "diagram", id: "blockchain", caption: "Chaque bloc contient des transactions et pointe vers le précédent." },
      { type: "list", items: ["Tout le monde peut **lire** le registre (c'est pour ça qu'on peut analyser un token).", "Personne ne peut **modifier** une transaction passée.", "Une [[transaction]] confirmée est **irréversible** : pas de « rembourser » ni de service client."] },
      { type: "callout", tone: "warn", text: "Irréversible veut dire : si tu envoies tes fonds à un arnaqueur, personne ne pourra les récupérer." },
      { type: "p", text: "Un [[token]] est un actif créé *sur* une blockchain existante. Tous les [[memecoins|memecoin]] sont des tokens." },
    ],
    quiz: [
      { id: "q1", q: "Une transaction envoyée par erreur sur la blockchain…", options: ["Peut être annulée par le support", "Est irréversible", "Est remboursée sous 48 h", "Disparaît au bout d'un mois"], answer: 1, explain: "Une fois confirmée, une transaction ne peut pas être annulée. C'est ce qui rend les arnaques crypto si dangereuses." },
      { id: "q2", q: "Pourquoi peut-on analyser qui détient un token ?", options: ["Parce que la blockchain est publique", "Parce que les devs publient la liste", "Grâce à un piratage", "On ne peut pas"], answer: 0, explain: "Le registre est public : n'importe qui peut lire les soldes des adresses." },
    ],
  },
  {
    slug: "wallet", title: "Le wallet : ton coffre-fort", minutes: 3,
    blocks: [
      { type: "p", text: "Un [[wallet]] ne « contient » pas tes cryptos : elles sont sur la blockchain. Le wallet contient tes **clés**, qui prouvent qu'elles t'appartiennent." },
      { type: "diagram", id: "wallet-keys" },
      { type: "list", items: ["Ton [[adresse]] (clé publique) : comme un IBAN, tu peux la partager.", "Ta [[clé privée]] : comme le code de ta carte + ta signature. Jamais partagée.", "[[Hot wallet]] (appli, extension) : pratique, plus exposé. [[Cold wallet]] (clé matérielle) : plus sûr."] },
      { type: "callout", tone: "tip", text: "Rugproof ne te demandera JAMAIS de connecter un wallet. Tout ici est en argent fictif." },
    ],
    quiz: [
      { id: "q1", q: "Que peux-tu partager sans danger ?", options: ["Ta clé privée", "Ta seed phrase", "Ton adresse publique", "Une capture de ta seed phrase"], answer: 2, explain: "L'adresse sert à recevoir des fonds, comme un IBAN. Le reste donne le contrôle total de ton wallet." },
      { id: "q2", q: "Où sont réellement tes cryptos ?", options: ["Dans ton téléphone", "Sur la blockchain", "Chez Phantom", "Sur un serveur de la banque"], answer: 1, explain: "Le wallet garde les clés ; les fonds sont enregistrés sur la blockchain." },
    ],
  },
  {
    slug: "seed-phrase", title: "La seed phrase : ne JAMAIS la partager", minutes: 3,
    blocks: [
      { type: "p", text: "La [[seed phrase]] (12 ou 24 mots) permet de recréer ton wallet n'importe où. **Celui qui a ces mots a ton argent.** Point." },
      { type: "callout", tone: "danger", text: "Aucun support, aucun admin Discord, aucun site d'airdrop, aucune appli légitime ne te demandera jamais ta seed phrase. Si on te la demande, c'est une arnaque. 100 % du temps." },
      { type: "list", items: ["Écris-la sur papier, garde-la hors ligne.", "Jamais en photo, jamais dans le cloud, jamais dans un mail ou une note synchronisée.", "Ne la tape jamais sur un site web.", "Méfie-toi des « vérifications de wallet » et des « synchronisations »."] },
      { type: "example", title: "Scénario réel", text: "Tu poses une question sur Discord. Un « Support Team » t'écrit en privé : « Remplis ce formulaire de validation pour débloquer tes tokens ». Le formulaire demande ta phrase. Quelques minutes après, ton wallet est vide." },
    ],
    quiz: [
      { id: "q1", q: "Un admin Discord t'écrit en DM pour t'aider et demande ta seed phrase. C'est…", options: ["Normal pour vérifier ton identité", "Une arnaque, toujours", "OK si son profil a un badge", "OK si tu ne donnes que la moitié des mots"], answer: 1, explain: "Les vrais admins ne t'écrivent pas en premier en DM et ne demandent jamais ta phrase. Même une partie des mots réduit énormément la sécurité." },
      { id: "q2", q: "Meilleur endroit pour stocker ta seed phrase ?", options: ["Une note sur ton téléphone", "Un mail à toi-même", "Sur papier, hors ligne", "Une capture d'écran"], answer: 2, explain: "Tout ce qui est en ligne ou synchronisé peut être piraté." },
    ],
  },
  {
    slug: "cex-dex", title: "CEX vs DEX", minutes: 3,
    blocks: [
      { type: "diagram", id: "cex-dex" },
      { type: "p", text: "Sur un [[CEX]] (Binance, Coinbase…), une entreprise garde tes fonds et fait se rencontrer acheteurs et vendeurs via un [[carnet d'ordres]]. Il y a un [[KYC]] et un service client." },
      { type: "p", text: "Sur un [[DEX]] (Raydium, Orca, Uniswap…), tu échanges directement depuis ton wallet contre un [[pool de liquidité]]. N'importe qui peut lister n'importe quel token : c'est là que vivent les memecoins… et les arnaques." },
      { type: "callout", tone: "warn", text: "Sur un DEX, personne ne vérifie les tokens. Copier un nom ou un logo est gratuit : vérifie toujours l'adresse du contrat." },
    ],
    quiz: [
      { id: "q1", q: "Où trouve-t-on la plupart des nouveaux memecoins ?", options: ["Sur les CEX régulés", "Sur les DEX", "En banque", "Uniquement sur Bitcoin"], answer: 1, explain: "N'importe qui peut créer un pool sur un DEX en quelques minutes." },
      { id: "q2", q: "Deux tokens ont le même nom et le même logo. Comment savoir lequel est le bon ?", options: ["Le plus cher", "Celui avec le plus de likes", "L'adresse du contrat", "Le premier dans la recherche"], answer: 2, explain: "Le nom et le logo se copient. L'adresse du contrat est unique." },
    ],
  },
  {
    slug: "reseaux", title: "Solana, Ethereum, Base", minutes: 3,
    blocks: [
      { type: "list", items: ["**[[Solana]]** : rapide, frais minimes. Épicentre des memecoins (launchpads comme Pump.fun). Tokens au standard [[SPL]].", "**[[Ethereum]]** : la plus grosse blockchain de smart contracts. [[Gas]] plus cher. Tokens [[ERC-20]].", "**[[Base]]** : [[Layer 2]] d'Ethereum, frais faibles, de plus en plus de memecoins."] },
      { type: "callout", tone: "tip", text: "Frais faibles = lancer un token coûte presque rien = des milliers de nouveaux tokens par jour, dont une énorme part d'arnaques ou de projets morts en quelques heures." },
    ],
    quiz: [
      { id: "q1", q: "Pourquoi tant de memecoins sur Solana ?", options: ["Ils sont garantis", "Créer et échanger un token y coûte très peu", "Solana interdit les arnaques", "C'est la seule blockchain"], answer: 1, explain: "Des frais très bas facilitent les lancements… et les arnaques." },
    ],
  },
])

const memecoin = mod("debutant", "memecoin", { title: "Comprendre un memecoin", emoji: "🐸", description: "Market cap vs prix, liquidité, volume, frais et slippage." }, [
  {
    slug: "quest-ce-quun-memecoin", title: "C'est quoi, un memecoin ?", minutes: 3,
    blocks: [
      { type: "p", text: "Un [[memecoin]] est un token sans utilité réelle, porté par une blague, une image ou une communauté. Sa valeur est **purement spéculative** : il vaut ce que le prochain acheteur acceptera de payer." },
      { type: "list", items: ["Pas de revenus, pas de produit : seulement de l'attention et des [[narratifs|narratif]].", "Une poignée de succès très médiatisés… et une écrasante majorité de tokens qui finissent à zéro.", "Une volatilité extrême : −50 % en une heure est banal."] },
      { type: "callout", tone: "danger", text: "La plupart des gens qui tradent des memecoins perdent de l'argent. Les captures de « x100 » sur les réseaux sont l'exception, souvent mise en scène." },
    ],
    quiz: [
      { id: "q1", q: "D'où vient la valeur d'un memecoin ?", options: ["De ses bénéfices", "De la spéculation et de l'attention", "D'une garantie de l'État", "De l'or en réserve"], answer: 1, explain: "Aucun flux de revenus : le prix dépend uniquement de l'offre et de la demande." },
    ],
  },
  {
    slug: "market-cap-vs-prix", title: "Market cap vs prix", minutes: 4,
    blocks: [
      { type: "p", text: "Le piège n°1 du débutant : « ce token vaut 0,0001 $, il peut facilement aller à 1 $ ». Faux. Ce qui compte, c'est la [[market cap]]." },
      { type: "diagram", id: "mcap" },
      { type: "example", title: "Le calcul", text: "Prix 0,0001 $ × 1 000 milliards de tokens = 100 M$ de market cap. Pour atteindre 1 $, il faudrait 1 000 000 M$ (1 000 milliards de dollars) : plus que la plupart des entreprises au monde." },
      { type: "p", text: "La [[FDV]] prend en compte toute la [[supply]] future. Si la FDV est bien plus haute que la market cap, beaucoup de tokens peuvent encore arriver sur le marché." },
    ],
    quiz: [
      { id: "q1", q: "Prix 0,002 $, 500 millions de tokens en circulation. Market cap ?", options: ["1 000 $", "1 M$", "10 M$", "0,002 $"], answer: 1, explain: "0,002 × 500 000 000 = 1 000 000 $." },
      { id: "q2", q: "Un token « pas cher » à 0,00001 $…", options: ["A plus de potentiel", "N'est pas forcément petit : regarde la market cap", "Va forcément monter", "Est forcément une arnaque"], answer: 1, explain: "Le prix unitaire seul ne dit rien. La supply peut être gigantesque." },
    ],
  },
  {
    slug: "liquidite-volume", title: "Liquidité et volume", minutes: 4,
    blocks: [
      { type: "p", text: "Sur un DEX, tu n'achètes pas à une personne mais à un [[pool de liquidité]] : une réserve de deux tokens (ex. SOL et BONK)." },
      { type: "diagram", id: "liquidity-pool" },
      { type: "list", items: ["**[[Liquidité]] élevée** : tu peux acheter et vendre sans trop bouger le prix.", "**Liquidité faible** : ton propre achat fait monter le prix, et revendre fait chuter.", "Si le dev peut retirer la liquidité, c'est la porte ouverte au [[rug pull]]."] },
      { type: "p", text: "Le [[volume]] est le montant échangé sur une période. Un énorme volume avec peu de [[holders]] peut être du [[wash trading]] (faux volume)." },
    ],
    quiz: [
      { id: "q1", q: "Pourquoi une faible liquidité est-elle dangereuse ?", options: ["Les frais réseau augmentent", "Ton ordre bouge fortement le prix et revendre devient difficile", "Le token devient un stablecoin", "Elle ne l'est pas"], answer: 1, explain: "Avec peu de liquidité, chaque ordre a un gros impact de prix." },
    ],
  },
  {
    slug: "frais-slippage", title: "Frais et slippage", minutes: 4,
    blocks: [
      { type: "p", text: "Chaque trade coûte : les frais du pool (souvent ~0,25-0,3 %), les frais réseau, et le [[slippage]] : l'écart entre le prix affiché et le prix obtenu." },
      { type: "diagram", id: "slippage" },
      { type: "example", title: "Exemple", text: "Pool de 20 000 $ de liquidité. Tu achètes pour 1 000 $. Ton prix moyen sera ~10 % au-dessus du prix affiché. Et pour revendre, tu subiras à nouveau un impact." },
      { type: "callout", tone: "warn", text: "Un réglage de slippage très élevé (ex. 30 %) t'expose aux bots de [[sandwich attack]]. Le compte démo Rugproof calcule le slippage selon la liquidité réelle du pool." },
    ],
    quiz: [
      { id: "q1", q: "Le slippage augmente quand…", options: ["La liquidité augmente", "Ton ordre est grand par rapport à la liquidité", "Tu trades le matin", "Le token a un beau logo"], answer: 1, explain: "Le [[price impact]] dépend du rapport entre ta taille d'ordre et la liquidité du pool." },
      { id: "q2", q: "Un aller-retour (achat puis vente immédiate) sur un petit pool…", options: ["Ne coûte rien", "Fait perdre de l'argent à cause des frais et du slippage", "Rapporte toujours", "Est interdit"], answer: 1, explain: "Tu paies frais + impact à l'achat ET à la vente." },
    ],
  },
])

const risque = mod("debutant", "ordres-risque", { title: "Ordres et gestion du risque", emoji: "🪂", description: "Ordres market/limit, ne jamais investir plus que ce qu'on peut perdre, fiscalité." }, [
  {
    slug: "types-ordres", title: "Ordres market et limit", minutes: 3,
    blocks: [
      { type: "diagram", id: "order-types" },
      { type: "list", items: ["**[[Ordre market]]** : exécution immédiate au prix du moment (+ slippage).", "**[[Ordre limit]]** : exécution seulement si le prix atteint ton niveau.", "**[[Stop-loss]]** : vente automatique si le prix descend à ton seuil de perte.", "**[[Take-profit]]** : vente automatique à ton objectif."] },
      { type: "callout", tone: "tip", text: "Sur la plupart des DEX, les ordres limit/stop ne sont pas natifs : il faut des outils tiers. Le compte démo te les simule pour apprendre." },
    ],
    quiz: [
      { id: "q1", q: "Tu veux acheter seulement si le prix redescend à 0,05 $. Quel ordre ?", options: ["Market", "Limit", "Take-profit", "Aucun"], answer: 1, explain: "L'ordre limit attend que ton prix soit atteint." },
      { id: "q2", q: "Rôle du stop-loss ?", options: ["Garantir un gain", "Limiter la perte à un niveau décidé à l'avance", "Acheter plus bas", "Éviter les frais"], answer: 1, explain: "Il sort automatiquement de la position quand ton scénario est invalidé." },
    ],
  },
  {
    slug: "risque-de-base", title: "Ne jamais risquer plus que ce que tu peux perdre", minutes: 4,
    blocks: [
      { type: "p", text: "Règle d'or : l'argent mis sur des memecoins doit être de l'argent dont la perte **totale** ne change rien à ta vie. Pas ton loyer, pas tes économies, pas un crédit." },
      { type: "list", items: ["Décide ta perte maximale **avant** d'entrer (stop-loss).", "Une position ne devrait pas dépasser une petite part de ton capital (le compte démo alerte au-delà de 10 %).", "Beaucoup de traders disciplinés risquent ~1 % du capital par trade.", "Pas de [[levier|effet-de-levier]] quand on débute."] },
      { type: "diagram", id: "drawdown", caption: "Plus tu perds, plus il est dur de revenir." },
      { type: "example", title: "Le piège des pertes", text: "−50 % demande +100 % pour revenir à zéro. −90 % demande +900 %." },
    ],
    quiz: [
      { id: "q1", q: "Ton compte perd 50 %. Quel gain faut-il pour revenir au point de départ ?", options: ["+50 %", "+75 %", "+100 %", "+150 %"], answer: 2, explain: "De 1 000 $ à 500 $, il faut doubler (+100 %) pour revenir à 1 000 $." },
      { id: "q2", q: "Quel argent peut-on mettre sur des memecoins ?", options: ["Son épargne de précaution", "Un crédit à la consommation", "Une somme dont la perte totale est acceptable", "L'argent du loyer, si c'est rapide"], answer: 2, explain: "Il faut considérer que cet argent peut disparaître entièrement." },
    ],
  },
  {
    slug: "fiscalite-fr", title: "Fiscalité en France : l'essentiel", minutes: 4,
    blocks: [
      { type: "callout", tone: "warn", text: "TODO juriste/fiscaliste : contenu à faire valider par un professionnel. Les règles et taux évoluent : vérifie sur impots.gouv.fr avant toute déclaration." },
      { type: "list", items: ["En principe, pour un particulier, l'échange crypto contre crypto n'est pas imposable ; la vente contre euros (ou l'achat d'un bien) l'est.", "Les plus-values de cession d'actifs numériques des particuliers relèvent en principe d'une imposition forfaitaire ([[flat tax]]) : taux à vérifier pour l'année concernée.", "Il existe un seuil annuel de cessions en dessous duquel les gains sont exonérés (à vérifier).", "Déclaration : formulaire de plus-values sur actifs numériques (n° 2086) et déclaration des comptes détenus à l'étranger, y compris les comptes de plateformes (n° 3916-bis)."] },
      { type: "p", text: "Les moins-values aussi se déclarent. Garde un historique de tous tes trades (dates, montants, prix)." },
    ],
    quiz: [
      { id: "q1", q: "Que faut-il garder pour sa déclaration ?", options: ["Rien, la blockchain s'en charge", "L'historique de toutes ses transactions", "Seulement les gains", "Seulement les captures d'écran de gains"], answer: 1, explain: "Le calcul des plus-values nécessite un historique complet." },
    ],
  },
])

const antiScam = mod("debutant", "anti-arnaques", { title: "Module anti-arnaques", emoji: "🛡️", description: "Rug pull, honeypot, pump & dump, drainers, faux supports, approvals… obligatoire pour tous." }, [
  {
    slug: "rug-pull", title: "Le rug pull", minutes: 3,
    blocks: [
      { type: "p", text: "Un [[rug pull]] : les créateurs retirent la liquidité du pool ou vendent massivement leurs tokens. Le prix s'effondre à quasi zéro en quelques secondes." },
      { type: "diagram", id: "rug-pull" },
      { type: "list", items: ["Liquidité non verrouillée ([[liquidité lockée]]) ni brûlée ([[LP burn]]) : le dev peut la retirer.", "Le [[wallet du dev]] ou quelques [[top holders]] détiennent une grosse part de la supply.", "Variante : le [[soft rug]], le dev vend petit à petit et abandonne."] },
      { type: "callout", tone: "danger", text: "Un lock de liquidité de quelques jours ne protège presque de rien. Regarde la durée." },
    ],
    quiz: [
      { id: "q1", q: "Qu'est-ce qui rend un rug pull possible ?", options: ["Une liquidité retirable par le dev", "Un logo copié", "Un ticker trop long", "Un volume faible le dimanche"], answer: 0, explain: "Si la liquidité n'est ni lockée longtemps ni brûlée, le dev peut la retirer." },
      { id: "q2", q: "Le dev détient 35 % de la supply. Risque ?", options: ["Nul", "Élevé : il peut tout vendre sur les acheteurs", "Positif, il croit au projet", "Aucun si le logo est beau"], answer: 1, explain: "Une forte concentration permet un dump massif." },
    ],
  },
  {
    slug: "honeypot", title: "Le honeypot", minutes: 3,
    blocks: [
      { type: "p", text: "Un [[honeypot]] (pot de miel) : le contrat te laisse acheter… mais t'empêche de revendre (ou taxe la vente à 100 %)." },
      { type: "diagram", id: "honeypot" },
      { type: "list", items: ["Signe typique : graphique qui ne fait **que** monter, presque aucune vente.", "Sur Solana : une [[freeze authority]] active permet de geler ton token.", "Sur Ethereum/Base : fonctions de blacklist, [[taxes|taxe]] modifiables par le dev."] },
    ],
    quiz: [
      { id: "q1", q: "Graphique 100 % vert, des centaines d'achats, zéro vente. Tu penses…", options: ["Excellent momentum", "Possible honeypot : personne ne peut vendre", "C'est un stablecoin", "Achat immédiat"], answer: 1, explain: "Un marché sans vendeurs n'est pas naturel." },
    ],
  },
  {
    slug: "pump-and-dump", title: "Pump & dump", minutes: 3,
    blocks: [
      { type: "p", text: "Un groupe accumule un token discrètement, fait monter le prix et la hype ([[shill]], posts, « call » à heure fixe), puis revend tout au sommet sur les nouveaux acheteurs." },
      { type: "diagram", id: "pump-dump" },
      { type: "callout", tone: "warn", text: "Si tu achètes parce que « tout le monde en parle », tu es probablement l'[[exit liquidity]] de quelqu'un." },
    ],
    quiz: [
      { id: "q1", q: "Un groupe Telegram annonce « Achat groupé à 21h00, objectif x10 ». C'est…", options: ["Une stratégie sûre", "Un pump & dump organisé", "Un airdrop", "Un conseil d'investissement agréé"], answer: 1, explain: "Les organisateurs sont déjà positionnés et vendent sur l'afflux d'acheteurs." },
    ],
  },
  {
    slug: "faux-airdrops-drainers", title: "Faux airdrops et drainers", minutes: 4,
    blocks: [
      { type: "p", text: "Un [[faux airdrop]] te promet des tokens gratuits. Pour « réclamer », tu connectes ton wallet et tu **signes**. La [[signature]] est en réalité une autorisation de transfert : un [[drainer]] vide tout." },
      { type: "list", items: ["Tokens inconnus apparus dans ton wallet avec un lien « claim » : ne clique pas.", "Lis ce que tu signes. « Set approval for all », « transfer » : stop.", "Vérifie le domaine (lettre en plus, tiret, autre extension = [[phishing]]).", "Garde un wallet « jetable » séparé de ton wallet principal."] },
      { type: "callout", tone: "danger", text: "Connecter n'est pas toujours dangereux. Signer l'est. Et donner sa seed phrase l'est toujours." },
    ],
    quiz: [
      { id: "q1", q: "Un token inconnu est apparu dans ton wallet avec « Visit claim-reward.xyz ». Tu…", options: ["Vas réclamer", "Ignores et ne cliques sur rien", "Le revends immédiatement via le site", "Donnes ta seed pour vérifier"], answer: 1, explain: "C'est un appât classique vers un drainer." },
    ],
  },
  {
    slug: "faux-supports-influenceurs", title: "Faux supports, influenceurs payés, signaux payants", minutes: 4,
    blocks: [
      { type: "list", items: ["**[[Faux support]]** : ils t'écrivent en DM après ta question publique. Les vrais ne le font pas.", "**[[Influenceurs payés|influenceur-paye]]** : beaucoup reçoivent des tokens ou de l'argent pour promouvoir, et vendent pendant que leur audience achète.", "**[[Signaux payants]]** : « VIP, 10x garantis ». Ceux qui vendent le signal achètent avant toi."] },
      { type: "callout", tone: "tip", text: "Règle simple : quiconque te promet un gain garanti ment. Quiconque te contacte en privé en premier pour t'aider est suspect." },
    ],
    quiz: [
      { id: "q1", q: "Un influenceur poste « ce token va faire x50 » sans préciser qu'il est payé. Bon réflexe ?", options: ["Acheter avant les autres", "Supposer un conflit d'intérêts et vérifier on-chain", "Lui envoyer des fonds", "Acheter avec levier"], answer: 1, explain: "Vérifie la distribution des holders et ne prends jamais un post comme une analyse." },
    ],
  },
  {
    slug: "approvals", title: "Les autorisations de contrat (approvals)", minutes: 3,
    blocks: [
      { type: "p", text: "Quand tu utilises une appli DeFi, tu donnes souvent une [[approval]] : l'autorisation pour un contrat de dépenser tes tokens. Une approval **illimitée** à un contrat malveillant ou piraté peut vider ces tokens, même des mois plus tard." },
      { type: "list", items: ["Préfère des montants limités quand c'est possible.", "Fais régulièrement la [[révocation]] des approvals inutiles (via des outils reconnus, en vérifiant le domaine).", "Méfie-toi des signatures « off-chain » (permit) qui donnent aussi des droits."] },
    ],
    quiz: [
      { id: "q1", q: "Pourquoi une approval illimitée est-elle risquée ?", options: ["Elle coûte cher en gas", "Le contrat peut dépenser tous ces tokens, même plus tard", "Elle bloque ton wallet", "Elle n'est pas risquée"], answer: 1, explain: "Si le contrat est malveillant ou compromis, il peut utiliser l'autorisation à tout moment." },
    ],
  },
  {
    slug: "checklist", title: "La checklist « Avant d'acheter un token »", minutes: 4,
    blocks: [
      { type: "p", text: "Avant tout achat, passe ces points. Un seul rouge = tu passes ton chemin. Utilise la checklist interactive dans l'onglet Anti-arnaques." },
      { type: "list", ordered: true, items: ["[[Mint authority]] révoquée ?", "[[Freeze authority]] révoquée ?", "Liquidité lockée longtemps ou brûlée ?", "[[Top holders]] : top 10 sous ~20-30 % (hors pool) ?", "Pas de [[bundle]] ou de [[snipers|sniper]] massifs au lancement ?", "[[Âge du pool]] : pas quelques minutes ?", "Réseaux sociaux réels, anciens, pas créés hier ?", "Adresse du contrat vérifiée depuis une source fiable ?"] },
      { type: "callout", tone: "warn", text: "Une checklist au vert ne garantit rien : elle élimine seulement les pièges les plus grossiers." },
    ],
    quiz: [
      { id: "q1", q: "Tout est vert, sauf : le pool a 4 minutes. Tu…", options: ["Achètes, c'est tôt donc bon", "Attends : un pool aussi récent est très risqué", "Mets tout ton capital", "Demandes au dev en DM"], answer: 1, explain: "Les premières minutes concentrent snipers, bundles et rugs." },
      { id: "q2", q: "Une checklist au vert signifie…", options: ["Gain garanti", "Moins de pièges grossiers, mais aucun gain garanti", "Le token est audité", "Le token est régulé"], answer: 1, explain: "Elle réduit le risque d'arnaque, pas le risque de marché." },
    ],
  },
])

export const debutant: LevelCourse = {
  level: "debutant",
  title: "Débutant",
  tagline: "Les bases pour ne pas se faire piéger.",
  modules: [antiScam, bases, memecoin, risque],
  examSize: 20,
  examBank: [
    { id: "e1", q: "Qui peut légitimement te demander ta seed phrase ?", options: ["Le support de ton wallet", "Un admin Discord vérifié", "Personne, jamais", "Un site d'airdrop officiel"], answer: 2, explain: "Personne. Toute demande de seed phrase est une arnaque." },
    { id: "e2", q: "Market cap = ?", options: ["Prix × supply en circulation", "Volume × prix", "Liquidité × 2", "Prix de lancement"], answer: 0, explain: "La market cap mesure la valeur totale des tokens en circulation." },
    { id: "e3", q: "Un token à 0,0000001 $ est-il forcément « petit » ?", options: ["Oui", "Non, sa supply peut être énorme", "Oui s'il est sur Solana", "Oui si le logo est un chien"], answer: 1, explain: "C'est la market cap qui compte, pas le prix unitaire." },
    { id: "e4", q: "Sur un DEX, tu échanges contre…", options: ["Une banque", "Un pool de liquidité", "Le dev directement", "Un courtier"], answer: 1, explain: "Le pool fournit l'autre côté de l'échange." },
    { id: "e5", q: "Plus la liquidité est faible, plus…", options: ["Le slippage est faible", "Le slippage est élevé", "Les frais réseau baissent", "Le token est sûr"], answer: 1, explain: "Ton ordre pèse plus lourd face à une petite réserve." },
    { id: "e6", q: "Un honeypot, c'est…", options: ["Un token qu'on ne peut pas revendre", "Une récompense de staking", "Un wallet froid", "Un airdrop légitime"], answer: 0, explain: "Le contrat bloque ou taxe lourdement les ventes." },
    { id: "e7", q: "Rug pull : que fait le dev ?", options: ["Il brûle la liquidité", "Il retire la liquidité ou vend massivement", "Il fait un audit", "Il lock la liquidité 2 ans"], answer: 1, explain: "Le prix s'effondre quand la liquidité disparaît." },
    { id: "e8", q: "Liquidité brûlée (LP burn) signifie…", options: ["Le dev peut la retirer", "Plus personne ne peut la retirer", "Le token est mort", "Le pool est vide"], answer: 1, explain: "Les LP tokens détruits empêchent tout retrait de liquidité." },
    { id: "e9", q: "Mint authority active : risque ?", options: ["Aucun", "Le dev peut créer des tokens et diluer", "Le token est audité", "Le prix est bloqué"], answer: 1, explain: "Créer des tokens à volonté permet de les vendre sur le marché." },
    { id: "e10", q: "Freeze authority active sur Solana :", options: ["Le dev peut geler ton token", "Le token est plus rapide", "La liquidité est lockée", "C'est obligatoire"], answer: 0, explain: "Un token gelé ne peut plus être vendu." },
    { id: "e11", q: "« Claim ton airdrop, signe pour vérifier ton wallet » :", options: ["Normal", "Probable drainer", "Obligation légale", "Une simple connexion sans risque"], answer: 1, explain: "La signature peut autoriser un transfert de tes fonds." },
    { id: "e12", q: "Un ordre limit…", options: ["S'exécute immédiatement", "S'exécute seulement au prix que tu fixes", "Garantit un gain", "Évite tous les frais"], answer: 1, explain: "Il attend que le marché atteigne ton prix." },
    { id: "e13", q: "Le stop-loss sert à…", options: ["Limiter la perte", "Doubler la mise", "Acheter le creux", "Bloquer les frais"], answer: 0, explain: "Il coupe la position quand ton scénario est invalidé." },
    { id: "e14", q: "Perte de 50 % : gain nécessaire pour revenir à zéro ?", options: ["50 %", "100 %", "150 %", "200 %"], answer: 1, explain: "500 → 1 000 = +100 %." },
    { id: "e15", q: "Quel argent mettre sur un memecoin ?", options: ["Son épargne de précaution", "De l'argent emprunté", "Une somme dont la perte totale est acceptable", "Tout son capital pour maximiser"], answer: 2, explain: "Les memecoins peuvent aller à zéro." },
    { id: "e16", q: "CEX vs DEX : lequel garde tes fonds à ta place ?", options: ["CEX", "DEX", "Les deux", "Aucun"], answer: 0, explain: "Un CEX détient les fonds de ses clients ; sur un DEX tu gardes tes clés." },
    { id: "e17", q: "Un « support » te contacte en DM après ta question publique :", options: ["C'est attentionné", "Probable faux support", "Obligatoire sur Discord", "Il faut lui donner ton adresse et ta seed"], answer: 1, explain: "Les vrais supports ne démarchent pas en DM." },
    { id: "e18", q: "Un groupe vend des « signaux VIP x10 garantis ». Tu…", options: ["T'abonnes", "Fuis : promesse de gain garanti = arnaque", "Paies en crypto pour plus de discrétion", "Partages à tes amis"], answer: 1, explain: "Aucun gain n'est garanti, et les vendeurs de signaux profitent de tes achats." },
    { id: "e19", q: "Une approval illimitée à un contrat inconnu…", options: ["Est sans risque", "Peut permettre de vider ces tokens", "Accélère les transactions", "Est obligatoire pour chaque swap"], answer: 1, explain: "Révoque les approvals inutiles." },
    { id: "e20", q: "Le prix affiché est 1 $, tu es exécuté à 1,06 $. C'est…", options: ["Le spread du CEX", "Le slippage", "Une taxe d'État", "Un bonus"], answer: 1, explain: "L'écart entre prix attendu et obtenu." },
    { id: "e21", q: "Pump & dump : qui gagne ?", options: ["Les derniers acheteurs", "Les organisateurs positionnés tôt", "Tout le monde", "Personne"], answer: 1, explain: "Les derniers arrivés servent d'exit liquidity." },
    { id: "e22", q: "FDV beaucoup plus élevée que la market cap :", options: ["Beaucoup de tokens peuvent encore arriver sur le marché", "Le token est sous-évalué", "Aucune importance", "La liquidité est lockée"], answer: 0, explain: "La FDV inclut la supply future." },
    { id: "e23", q: "Solana est populaire pour les memecoins car…", options: ["Les frais sont très faibles", "Les arnaques y sont interdites", "Les prix ne baissent jamais", "C'est un CEX"], answer: 0, explain: "Lancer et échanger un token y coûte presque rien." },
    { id: "e24", q: "Deux tokens « PEPE » existent. Comment choisir le bon ?", options: ["Le moins cher", "L'adresse du contrat officielle", "Le plus gros logo", "Celui conseillé en DM"], answer: 1, explain: "Le nom se copie, pas l'adresse." },
    { id: "e25", q: "Le top 10 des holders détient 70 % (hors pool). Risque ?", options: ["Faible", "Très élevé", "Nul si le prix monte", "C'est le signe d'un audit"], answer: 1, explain: "Quelques wallets peuvent écraser le prix." },
    { id: "e26", q: "Pool créé il y a 3 minutes :", options: ["Opportunité sans risque", "Risque maximal (snipers, rugs)", "Garantie de x100", "Token régulé"], answer: 1, explain: "Les premières minutes sont les plus dangereuses." },
    { id: "e27", q: "Volume énorme mais seulement 40 holders :", options: ["Très sain", "Possible faux volume (wash trading)", "Signe de listing CEX", "Aucune info"], answer: 1, explain: "Un volume artificiel sert à attirer l'attention." },
    { id: "e28", q: "Où garder sa seed phrase ?", options: ["Sur papier, hors ligne", "Dans Google Drive", "Dans un DM à soi-même", "En photo"], answer: 0, explain: "Hors ligne, jamais synchronisée." },
    { id: "e29", q: "Les memecoins…", options: ["Sont garantis par la blockchain", "Ont une valeur purement spéculative", "Versent des dividendes", "Ne peuvent pas aller à zéro"], answer: 1, explain: "Aucune valeur fondamentale : ils peuvent aller à zéro." },
    { id: "e30", q: "Échanger crypto contre crypto (particulier, France) est en principe…", options: ["Imposable immédiatement", "Non imposable, la vente en euros l'est (à vérifier)", "Interdit", "Exonéré à vie"], answer: 1, explain: "Règle générale à faire valider par un pro ; garde un historique complet." },
  ],
}
