import { slugify } from "./slug"

export type GlossaryCat = "finance" | "marches" | "crypto" | "memecoin" | "securite" | "analyse"
export const CAT_LABEL: Record<GlossaryCat, string> = {
  finance: "Finance", marches: "Marchés & trading", crypto: "Crypto & blockchain",
  memecoin: "Memecoins & argot", securite: "Sécurité & arnaques", analyse: "Analyse",
}

export interface Term { slug: string; term: string; aliases: string[]; cat: GlossaryCat; def: string; example: string; related: string[] }

// [terme, catégorie, définition simple, exemple, termes liés (slugs), alias]
type Row = [string, GlossaryCat, string, string, string[], string[]?]

const ROWS: Row[] = [
  // ── Finance
  ["Actif", "finance", "Tout ce qui a une valeur et peut s'acheter ou se vendre : action, crypto, or…", "Le BONK est un actif numérique.", ["portefeuille", "liquidite"]],
  ["Allocation", "finance", "La façon dont tu répartis ton capital entre plusieurs actifs.", "80 % en stablecoin, 20 % en positions de test.", ["diversification", "portefeuille"]],
  ["Capital", "finance", "L'argent total dont tu disposes pour trader.", "Ton capital démo de départ est de 1 000 $ fictifs.", ["taille-de-position", "gestion-du-risque"]],
  ["Diversification", "finance", "Répartir son argent sur plusieurs actifs pour ne pas tout perdre sur un seul.", "Avoir 10 petites positions plutôt qu'une énorme.", ["allocation", "correlation"]],
  ["Corrélation", "finance", "Le fait que deux actifs bougent ensemble. Les memecoins sont très corrélés entre eux et au SOL/ETH.", "Quand le SOL chute, la plupart des memecoins Solana chutent aussi.", ["diversification"]],
  ["Gestion du risque", "finance", "L'ensemble des règles pour limiter tes pertes : taille de position, stop-loss, risque max par trade.", "Ne jamais risquer plus de 1 % du capital par trade.", ["stop-loss", "taille-de-position", "drawdown"]],
  ["Inflation", "finance", "Hausse générale des prix qui fait perdre du pouvoir d'achat à la monnaie. En crypto : création de nouveaux tokens.", "Un token avec 5 % d'émission par an est inflationniste.", ["supply", "tokenomics"]],
  ["Plus-value", "finance", "Le gain réalisé quand tu revends plus cher que ton prix d'achat.", "Acheté 100 $, revendu 130 $ : 30 $ de plus-value (avant frais et impôts).", ["moins-value", "pnl", "flat-tax"]],
  ["Moins-value", "finance", "La perte réalisée quand tu revends moins cher que ton prix d'achat.", "Acheté 100 $, revendu 70 $ : 30 $ de moins-value.", ["plus-value", "pnl"]],
  ["Flat tax", "finance", "Prélèvement forfaitaire unique en France sur certains gains. Règles crypto spécifiques : à vérifier auprès d'un pro.", "Les plus-values de cession d'actifs numériques des particuliers sont en principe imposées au PFU (à faire valider).", ["plus-value"], ["PFU"]],
  ["Portefeuille", "finance", "L'ensemble de tes positions et de ton cash. À ne pas confondre avec un wallet crypto.", "Ton portefeuille démo : 700 $ de cash + 3 positions.", ["wallet", "allocation"]],
  ["Liquidité", "finance", "La facilité à acheter ou vendre sans faire bouger le prix. En DeFi, l'argent déposé dans un pool.", "Un pool à 5 M$ de liquidité absorbe un achat de 500 $ sans broncher.", ["pool-de-liquidite", "slippage", "lp"]],
  ["Volatilité", "finance", "L'ampleur des variations de prix. Les memecoins sont parmi les actifs les plus volatils qui existent.", "−40 % puis +60 % dans la même journée.", ["risque", "atr"]],
  ["Risque", "finance", "La possibilité de perdre tout ou partie de ton argent. Sur les memecoins, il est extrême.", "Un rug peut faire perdre 100 % en quelques secondes.", ["gestion-du-risque", "volatilite"]],
  ["Rendement", "finance", "Ce que rapporte (ou fait perdre) un placement, en pourcentage.", "+15 % sur un mois.", ["pnl", "apy"]],
  ["APY", "finance", "Rendement annuel avec intérêts composés. Un APY délirant (1 000 %+) est un signal d'alerte.", "« 10 000 % APY garanti » = fuis.", ["rendement", "ponzi"]],
  ["Ponzi", "securite", "Montage où les anciens sont payés avec l'argent des nouveaux. S'effondre quand les entrées s'arrêtent.", "Une « plateforme » qui promet 2 % par jour.", ["apy", "rug-pull"]],
  ["Effet de levier", "finance", "Emprunter pour trader plus gros que ton capital. Multiplie les gains ET les pertes ; peut liquider ton compte.", "Levier x10 : une baisse de 10 % efface 100 % de ta mise.", ["liquidation"], ["levier", "leverage"]],
  ["Liquidation", "finance", "Fermeture forcée d'une position à levier quand tes pertes atteignent ta mise.", "Levier x20, le prix baisse de 5 % : liquidé.", ["effet-de-levier"]],
  ["Cash", "finance", "La partie de ton capital non investie. Rester en cash est aussi une décision.", "Pas de setup clair ? Tu restes en cash.", ["stablecoin", "capital"]],
  // ── Marchés & trading
  ["Prix", "marches", "Le montant auquel s'échange une unité d'un actif à un instant donné.", "1 BONK = 0,00002 $.", ["market-cap"]],
  ["Ordre market", "marches", "Ordre exécuté immédiatement au meilleur prix disponible. Rapide mais subit le slippage.", "Acheter maintenant, quel que soit le prix exact.", ["ordre-limit", "slippage"], ["ordre au marché", "market order"]],
  ["Ordre limit", "marches", "Ordre exécuté seulement si le prix atteint le niveau que tu fixes.", "Acheter seulement si le prix descend à 0,10 $.", ["ordre-market"], ["ordre limite", "limit order"]],
  ["Stop-loss", "marches", "Ordre qui vend automatiquement si le prix descend à un niveau défini, pour limiter ta perte.", "Entrée à 1 $, stop-loss à 0,90 $ : perte max ≈ 10 %.", ["take-profit", "gestion-du-risque", "plan-de-trade"], ["SL", "stop loss"]],
  ["Take-profit", "marches", "Ordre qui vend automatiquement quand le prix atteint ton objectif de gain.", "Entrée à 1 $, take-profit à 1,30 $.", ["stop-loss", "ratio-risque-rendement"], ["TP", "take profit"]],
  ["Slippage", "marches", "Écart entre le prix attendu et le prix réellement obtenu. Plus la liquidité est faible, plus il est élevé.", "Tu vises 1 $, tu es exécuté à 1,04 $ : 4 % de slippage.", ["liquidite", "price-impact", "spread"]],
  ["Price impact", "marches", "La variation de prix causée par TON ordre dans un pool. Énorme sur les petits pools.", "Acheter 1 000 $ dans un pool de 10 000 $ fait monter le prix de ~20 %.", ["slippage", "pool-de-liquidite"]],
  ["Spread", "marches", "Écart entre le meilleur prix d'achat et le meilleur prix de vente.", "Achat 1,01 $, vente 0,99 $ : spread de 0,02 $.", ["slippage", "carnet-d-ordres"]],
  ["Carnet d'ordres", "marches", "La liste des ordres d'achat et de vente en attente sur un exchange centralisé.", "Sur un CEX, tu vois les murs d'achat dans le carnet.", ["cex", "spread"], ["order book"]],
  ["Volume", "marches", "Montant total échangé sur une période. Un volume élevé sans holders = possible wash trading.", "Volume 24 h : 3 M$.", ["wash-trading", "liquidite"]],
  ["Market cap", "marches", "Capitalisation : prix × nombre de tokens en circulation. Indique la « taille » d'un projet, pas son prix.", "0,001 $ × 1 milliard de tokens = 1 M$ de market cap.", ["fdv", "supply", "prix"], ["capitalisation", "mcap"]],
  ["FDV", "marches", "Fully Diluted Valuation : prix × supply maximale. Montre la valorisation si tous les tokens existaient.", "Market cap 10 M$ mais FDV 100 M$ : beaucoup de tokens à venir.", ["market-cap", "supply", "unlock"]],
  ["Supply", "marches", "Nombre de tokens. Circulating = en circulation ; total/max = au total.", "Supply max : 1 milliard.", ["market-cap", "fdv"]],
  ["ATH", "marches", "All-Time High : le plus haut prix jamais atteint.", "Le token est à −80 % de son ATH.", ["atl"]],
  ["ATL", "marches", "All-Time Low : le plus bas prix jamais atteint.", "Nouveau ATL après le rug.", ["ath"]],
  ["Bull market", "marches", "Période où les prix montent globalement.", "En bull market, même les mauvais tokens montent… un temps.", ["bear-market"], ["bull"]],
  ["Bear market", "marches", "Période où les prix baissent globalement.", "En bear market, la liquidité des memecoins s'évapore.", ["bull-market"], ["bear"]],
  ["Long", "marches", "Parier sur la hausse (acheter).", "Être long BONK.", ["short"]],
  ["Short", "marches", "Parier sur la baisse (vendre à découvert, souvent avec levier).", "Shorter un token surévalué : risque de perte illimitée.", ["long", "effet-de-levier"]],
  ["Position", "marches", "Un trade ouvert : ce que tu détiens sur un actif.", "Position de 50 $ sur WIF.", ["taille-de-position", "pnl"]],
  ["Taille de position", "marches", "Combien tu mets sur un trade. Se calcule à partir du risque accepté et de la distance au stop-loss.", "Risquer 10 $ avec un stop à −10 % = position de 100 $.", ["gestion-du-risque", "stop-loss"], ["position sizing"]],
  ["PnL", "marches", "Profit and Loss : ton gain ou ta perte. Latent tant que la position est ouverte, réalisé quand tu vends.", "PnL latent : +12 $.", ["plus-value", "moins-value"], ["P&L"]],
  ["Drawdown", "marches", "Baisse entre un sommet de ton capital et le creux qui suit.", "Ton compte passe de 1 200 $ à 900 $ : drawdown de 25 %.", ["gestion-du-risque", "winrate"]],
  ["Winrate", "marches", "Pourcentage de trades gagnants. Seul, il ne dit rien : un winrate de 80 % peut perdre de l'argent.", "8 gains de 1 $ et 2 pertes de 10 $ : winrate 80 %, PnL −12 $.", ["expectancy", "ratio-risque-rendement"]],
  ["Expectancy", "marches", "Gain moyen attendu par trade : (winrate × gain moyen) − (taux de perte × perte moyenne).", "Expectancy négative = stratégie perdante à long terme.", ["winrate", "ratio-risque-rendement"], ["espérance de gain", "espérance"]],
  ["Ratio risque/rendement", "marches", "Ce que tu peux gagner comparé à ce que tu risques sur un trade.", "Stop à −5 %, objectif à +15 % : ratio 1:3.", ["stop-loss", "take-profit", "expectancy"], ["R:R", "risk reward"]],
  ["Plan de trade", "marches", "Décision écrite AVANT d'entrer : raison, entrée, stop-loss, take-profit, taille.", "« J'entre sur cassure, stop sous le support, objectif à la résistance. »", ["stop-loss", "journal-de-trading"]],
  ["Journal de trading", "marches", "Carnet où tu notes chaque trade et sa raison pour analyser tes erreurs.", "Tu relis ton journal : tes pertes viennent toutes de FOMO.", ["plan-de-trade", "fomo"]],
  ["DCA", "marches", "Dollar-Cost Averaging : acheter une somme fixe à intervalles réguliers pour lisser le prix d'entrée.", "50 $ de BTC chaque mois. Inadapté aux memecoins qui peuvent aller à zéro.", ["moyenne-a-la-baisse"]],
  ["Moyenne à la baisse", "marches", "Racheter un actif qui baisse pour réduire son prix moyen. Dangereux sans plan : on renforce une position perdante.", "Racheter un token qui vient de rug = jeter de l'argent.", ["dca", "revenge-trading"], ["averaging down"]],
  ["Timeframe", "analyse", "L'unité de temps d'une bougie sur un graphique (1 min, 1 h, 1 jour…).", "Sur le timeframe 5 min, chaque bougie = 5 minutes.", ["bougie"], ["unité de temps"]],
  ["Scalping", "marches", "Trading très court terme (secondes à minutes). Frais et slippage le rendent difficile sur les memecoins.", "", ["day-trading", "slippage"]],
  ["Day trading", "marches", "Ouvrir et fermer ses positions dans la même journée.", "", ["swing-trading", "scalping"]],
  ["Swing trading", "marches", "Garder des positions plusieurs jours pour capter un mouvement.", "", ["day-trading"]],
  ["Exit liquidity", "memecoin", "Les acheteurs tardifs qui servent à faire sortir les premiers. Si tu achètes la hype, c'est souvent toi.", "L'influenceur vend pendant que sa communauté achète : elle est son exit liquidity.", ["pump-and-dump", "fomo"]],
  // ── Crypto & blockchain
  ["Blockchain", "crypto", "Registre public partagé où les transactions sont enregistrées en blocs, liés entre eux, quasi impossibles à modifier.", "Chaque achat de memecoin est visible sur la blockchain.", ["bloc", "transaction", "explorateur"]],
  ["Bloc", "crypto", "Paquet de transactions ajouté à la blockchain.", "Solana produit un bloc toutes les ~0,4 s.", ["blockchain"]],
  ["Transaction", "crypto", "Opération enregistrée sur la blockchain (envoi, swap…). Irréversible une fois confirmée.", "Une transaction envoyée à la mauvaise adresse est perdue.", ["blockchain", "gas"]],
  ["Crypto-monnaie", "crypto", "Monnaie numérique qui fonctionne sur une blockchain.", "BTC, ETH, SOL.", ["token", "blockchain"], ["crypto", "cryptomonnaie"]],
  ["Token", "crypto", "Actif créé sur une blockchain existante (ex. sur Solana). Tous les memecoins sont des tokens.", "BONK est un token SPL sur Solana.", ["memecoin", "smart-contract", "spl"], ["jeton"]],
  ["Coin", "crypto", "Crypto native de sa propre blockchain (BTC, ETH, SOL). Par abus, on appelle aussi les tokens « coins ».", "", ["token"]],
  ["Wallet", "crypto", "Portefeuille crypto : logiciel ou appareil qui détient tes clés et te permet de signer des transactions.", "Phantom, Solflare, Ledger.", ["seed-phrase", "cle-privee", "hot-wallet", "cold-wallet"], ["portefeuille crypto"]],
  ["Seed phrase", "securite", "12 ou 24 mots qui permettent de recréer ton wallet. Quiconque la connaît peut vider tes fonds. Ne la partage JAMAIS.", "Aucun support, aucun site, aucune appli légitime ne te la demandera.", ["cle-privee", "wallet", "drainer"], ["phrase de récupération", "mnemonic", "recovery phrase"]],
  ["Clé privée", "securite", "Code secret qui prouve que tu possèdes une adresse. Comme la seed phrase : à ne jamais partager.", "", ["seed-phrase", "cle-publique"], ["private key"]],
  ["Clé publique", "crypto", "Ton adresse : on peut la partager pour recevoir des fonds.", "Partager ton adresse est sans danger ; partager ta clé privée, non.", ["cle-privee", "adresse"], ["adresse publique"]],
  ["Adresse", "crypto", "Identifiant public d'un wallet ou d'un contrat (ex. une longue chaîne de caractères sur Solana).", "Vérifie toujours l'adresse du contrat, pas seulement le nom du token.", ["cle-publique", "smart-contract"]],
  ["Hot wallet", "crypto", "Wallet connecté à Internet (appli, extension). Pratique mais plus exposé.", "Phantom est un hot wallet.", ["cold-wallet", "wallet"]],
  ["Cold wallet", "crypto", "Wallet hors ligne (clé matérielle). Plus sûr pour stocker.", "Un Ledger est un cold wallet.", ["hot-wallet", "wallet"], ["hardware wallet"]],
  ["CEX", "crypto", "Exchange centralisé : une entreprise garde tes fonds et gère un carnet d'ordres.", "Binance, Coinbase, Kraken.", ["dex", "kyc", "carnet-d-ordres"]],
  ["DEX", "crypto", "Exchange décentralisé : tu échanges directement depuis ton wallet via des smart contracts et des pools.", "Raydium, Orca (Solana), Uniswap (Ethereum).", ["cex", "pool-de-liquidite", "swap"]],
  ["Swap", "crypto", "Échanger un token contre un autre sur un DEX.", "Swapper 1 SOL contre du BONK.", ["dex", "slippage"]],
  ["KYC", "crypto", "Know Your Customer : vérification d'identité demandée par les plateformes régulées.", "Un CEX régulé te demande ta pièce d'identité.", ["cex"]],
  ["Smart contract", "crypto", "Programme déployé sur la blockchain qui s'exécute automatiquement. Un token est un smart contract.", "Le contrat d'un honeypot bloque les ventes.", ["token", "audit", "honeypot"], ["contrat intelligent", "contrat"]],
  ["Gas", "crypto", "Frais payés au réseau pour exécuter une transaction.", "Sur Ethereum, le gas peut coûter plusieurs dollars ; sur Solana, une fraction de centime.", ["transaction", "priority-fee"], ["frais de réseau", "gas fees"]],
  ["Priority fee", "crypto", "Pourboire ajouté pour que ta transaction passe plus vite (Solana).", "", ["gas", "mev"]],
  ["Ethereum", "crypto", "Blockchain de smart contracts la plus utilisée. Frais plus élevés, mais écosystème énorme.", "", ["erc-20", "layer-2", "base"], ["ETH"]],
  ["Solana", "crypto", "Blockchain rapide et peu chère, épicentre des memecoins depuis 2023.", "Pump.fun est sur Solana.", ["spl", "launchpad"], ["SOL"]],
  ["Base", "crypto", "Layer 2 d'Ethereum lancé par Coinbase, populaire pour les memecoins.", "", ["layer-2", "ethereum"]],
  ["Layer 2", "crypto", "Réseau construit au-dessus d'une blockchain (souvent Ethereum) pour des transactions moins chères.", "Base, Arbitrum.", ["ethereum", "base"], ["L2"]],
  ["ERC-20", "crypto", "Standard des tokens sur Ethereum (et ses L2).", "", ["token", "ethereum", "spl"]],
  ["SPL", "crypto", "Standard des tokens sur Solana.", "", ["token", "solana"]],
  ["Stablecoin", "crypto", "Token conçu pour valoir 1 $ (USDC, USDT). Sert de « cash » en crypto.", "", ["cash", "depeg"]],
  ["Depeg", "crypto", "Quand un stablecoin perd sa parité (ex. vaut 0,95 $).", "", ["stablecoin"]],
  ["Explorateur", "crypto", "Site pour consulter les transactions d'une blockchain.", "Solscan pour Solana, Etherscan pour Ethereum.", ["blockchain", "on-chain"], ["block explorer"]],
  ["On-chain", "crypto", "Ce qui se passe et se vérifie directement sur la blockchain.", "Les données on-chain montrent qui détient le token.", ["explorateur", "off-chain"]],
  ["Off-chain", "crypto", "Ce qui se passe hors de la blockchain (réseaux sociaux, serveurs).", "", ["on-chain"]],
  ["Bridge", "crypto", "Pont pour transférer des actifs d'une blockchain à une autre. Cible fréquente de piratages.", "", ["layer-2"]],
  ["DeFi", "crypto", "Finance décentralisée : services financiers via smart contracts, sans intermédiaire.", "", ["dex", "smart-contract"]],
  ["NFT", "crypto", "Token unique (non interchangeable), souvent lié à une image.", "", ["token"]],
  ["Mint", "crypto", "Créer de nouveaux tokens. Sur Solana, désigne aussi l'adresse d'un token.", "Le dev a minté 1 milliard de tokens.", ["mint-authority", "supply"]],
  ["Burn", "crypto", "Détruire des tokens (ou des LP tokens) en les envoyant à une adresse inutilisable.", "Liquidité burn = le dev ne peut plus la retirer.", ["lp-burn", "supply"]],
  ["Halving", "crypto", "Division par deux de la récompense des mineurs de Bitcoin, tous les ~4 ans.", "", ["crypto-monnaie"]],
  ["Altcoin", "crypto", "Toute crypto autre que le Bitcoin.", "", ["coin"]],
  ["Dominance BTC", "crypto", "Part du Bitcoin dans la capitalisation totale crypto.", "", ["altcoin"]],
  ["Oracle", "crypto", "Service qui apporte des données extérieures (prix…) aux smart contracts.", "", ["smart-contract"]],
  ["MEV", "crypto", "Valeur extraite par ceux qui ordonnent les transactions (ex. sandwich attacks).", "Un bot te « sandwiche » : achète avant toi et revend juste après.", ["sandwich-attack", "slippage"]],
  ["Sandwich attack", "securite", "Un bot achète juste avant ta transaction et revend juste après, en profitant de ton slippage.", "Mettre un slippage de 50 % t'expose aux sandwichs.", ["mev", "slippage"]],
  ["Approval", "securite", "Autorisation donnée à un contrat de dépenser tes tokens. Une approval illimitée à un contrat malveillant = fonds volés.", "Révoque régulièrement les approvals inutiles.", ["drainer", "smart-contract"], ["autorisation"]],
  ["Signature", "securite", "Validation d'une action avec ton wallet. Signer sans lire peut tout vider.", "Un faux site te fait signer une « vérification » qui est en fait un transfert.", ["approval", "drainer"]],
  // ── Memecoins & argot
  ["Memecoin", "memecoin", "Token sans utilité réelle, porté par une blague, une image ou une communauté. Valeur 100 % spéculative.", "DOGE, BONK, WIF, PEPE.", ["token", "narratif", "rug-pull"], ["meme coin"]],
  ["Narratif", "memecoin", "Thème à la mode qui attire l'argent (chiens, chats, IA, politique…).", "Le narratif IA fait monter tous les tokens « agent ».", ["cycle-de-narratifs", "hype"], ["meta"]],
  ["Cycle de narratifs", "memecoin", "Rotation rapide des thèmes à la mode. Arriver tard dans un narratif = souvent acheter le sommet.", "", ["narratif", "exit-liquidity"]],
  ["Hype", "memecoin", "Engouement soudain, souvent fabriqué.", "", ["fomo", "shill"]],
  ["Ape", "memecoin", "Acheter impulsivement, sans analyse.", "« J'ai apé 2 SOL sans lire la fiche. »", ["fomo", "degen"], ["aper", "aped"]],
  ["Degen", "memecoin", "Trader qui prend des risques extrêmes. Revendiqué avec fierté… jusqu'à la perte.", "", ["ape"]],
  ["Jeet", "memecoin", "Insulte pour quelqu'un qui vend vite. Souvent lancée pour t'empêcher de prendre tes gains.", "« Ne sois pas un jeet, hold ! » : manipulation classique.", ["diamond-hands", "paper-hands"]],
  ["Paper hands", "memecoin", "« Mains de papier » : vendre au moindre mouvement.", "", ["diamond-hands", "jeet"]],
  ["Diamond hands", "memecoin", "« Mains de diamant » : garder coûte que coûte. Peut mener à tout perdre.", "", ["paper-hands", "hodl"]],
  ["HODL", "memecoin", "Garder une position sur le long terme, quoi qu'il arrive.", "", ["diamond-hands"], ["hold"]],
  ["Bag", "memecoin", "Les tokens que tu détiens. « Bag holder » : coincé avec un bag qui a chuté.", "« Je suis bag holder de ce token mort. »", ["exit-liquidity"], ["bags", "bagholder"]],
  ["Moon", "memecoin", "Hausse énorme espérée. « To the moon » est un slogan, pas une analyse.", "", ["pump", "fomo"], ["to the moon"]],
  ["Pump", "memecoin", "Hausse rapide du prix.", "", ["dump", "pump-and-dump"]],
  ["Dump", "memecoin", "Chute rapide du prix, souvent quand des gros vendent.", "", ["pump", "pump-and-dump"]],
  ["WAGMI", "memecoin", "« We're All Gonna Make It » : slogan d'euphorie collective.", "", ["ngmi"]],
  ["NGMI", "memecoin", "« Not Gonna Make It » : moquerie.", "", ["wagmi"]],
  ["GM", "memecoin", "« Good morning » : salut rituel des communautés crypto.", "", []],
  ["Shill", "memecoin", "Promouvoir un token avec insistance, souvent parce qu'on en détient ou qu'on est payé.", "", ["influenceur-paye", "kol"]],
  ["KOL", "memecoin", "Key Opinion Leader : influenceur crypto. Beaucoup sont payés pour promouvoir.", "", ["shill", "influenceur-paye"]],
  ["CT", "memecoin", "Crypto Twitter : la communauté crypto sur X.", "", ["kol"]],
  ["Alpha", "memecoin", "Info supposée exclusive qui donnerait un avantage. Souvent vendue… et fausse.", "« Groupe alpha payant » = signal d'alerte.", ["signaux-payants"]],
  ["CTO", "memecoin", "Community Takeover : la communauté reprend un token abandonné par son dev.", "", ["dev"]],
  ["Dev", "memecoin", "Créateur d'un token. « Dev sold » = le créateur a vendu ses tokens.", "", ["wallet-du-dev", "rug-pull"]],
  ["Wallet du dev", "analyse", "Adresse du créateur. Surveiller s'il détient beaucoup de supply ou vend.", "Le dev détient 15 % de la supply : danger.", ["dev", "top-holders"], ["dev wallet"]],
  ["Launchpad", "memecoin", "Plateforme qui permet de créer et lancer un token en quelques clics.", "Pump.fun, LetsBonk.", ["bonding-curve", "graduation"]],
  ["Bonding curve", "memecoin", "Formule qui fixe le prix selon la quantité achetée au lancement : plus on achète, plus le prix monte.", "Les premiers acheteurs paient beaucoup moins cher que les derniers.", ["launchpad", "graduation"]],
  ["Graduation", "memecoin", "Moment où un token quitte la bonding curve d'un launchpad pour être listé sur un DEX avec un vrai pool.", "", ["bonding-curve", "launchpad"], ["migration"]],
  ["Sniper", "analyse", "Bot ou wallet qui achète dans les toutes premières secondes d'un lancement.", "Des snipers détiennent 30 % : ils vendront sur toi.", ["bundle", "top-holders"]],
  ["Bundle", "analyse", "Plusieurs wallets qui achètent dans la même transaction/bloc au lancement, souvent contrôlés par le dev.", "Supply bundlée à 40 % = rug probable.", ["sniper", "wallet-du-dev"]],
  ["Top holders", "analyse", "Les plus gros détenteurs d'un token. Trop concentrés = risque de dump.", "Top 10 holders = 60 % de la supply : très risqué.", ["holders", "bundle"]],
  ["Holders", "analyse", "Nombre d'adresses qui détiennent le token.", "", ["top-holders"]],
  ["Whale", "memecoin", "Gros détenteur capable de faire bouger le prix.", "", ["top-holders"], ["baleine"]],
  ["Airdrop", "memecoin", "Distribution gratuite de tokens. Très utilisé par les arnaqueurs (« claim ton airdrop »).", "Un airdrop qui demande de signer une transaction = probable drainer.", ["faux-airdrop", "drainer"]],
  ["FOMO", "memecoin", "Fear Of Missing Out : peur de rater une hausse, qui pousse à acheter n'importe quand.", "Acheter après +300 % par peur de rater la suite.", ["fud", "ape", "exit-liquidity"]],
  ["FUD", "memecoin", "Fear, Uncertainty, Doubt : peur et doute, parfois légitimes, parfois répandus exprès.", "« C'est du FUD » sert aussi à faire taire des alertes réelles.", ["fomo"]],
  ["Revenge trading", "memecoin", "Trader pour « se refaire » après une perte. Mène à des pertes plus grandes.", "Perdre 50 $ puis tout miser pour récupérer.", ["fomo", "tilt"]],
  ["Tilt", "memecoin", "État émotionnel où tu ne prends plus de décisions rationnelles.", "", ["revenge-trading"]],
  ["Wen", "memecoin", "« When » déformé : « wen moon ? », « wen listing ? ».", "", []],
  ["Ticker", "memecoin", "Symbole court d'un token (BONK, WIF). Plusieurs tokens peuvent avoir le même ticker : vérifie l'adresse.", "", ["adresse"]],
  ["Boost", "memecoin", "Mise en avant payante d'un token sur un agrégateur. Ce n'est pas un gage de qualité.", "", ["shill"]],
  // ── Sécurité & arnaques
  ["Rug pull", "securite", "Arnaque où les créateurs retirent la liquidité ou vendent massivement : le token s'effondre à ~0.", "Le dev retire le pool : ton token ne vaut plus rien.", ["liquidite-lockee", "lp-burn", "honeypot"], ["rug", "rugged", "se faire rug"]],
  ["Soft rug", "securite", "Le dev abandonne le projet et vend progressivement au lieu de tout retirer d'un coup.", "", ["rug-pull", "dev"]],
  ["Honeypot", "securite", "Token dont le contrat empêche (ou taxe à 100 %) la revente. Tu peux acheter, pas vendre.", "Le graphique ne fait que monter : personne ne peut vendre.", ["rug-pull", "freeze-authority", "taxe"]],
  ["Pump and dump", "securite", "Hausse orchestrée par un groupe qui revend ensuite au sommet sur les nouveaux acheteurs.", "Un groupe Telegram annonce « achetez à 18 h00 ».", ["exit-liquidity", "shill"], ["pump & dump", "P&D"]],
  ["Drainer", "securite", "Script malveillant qui vide ton wallet dès que tu signes la mauvaise transaction.", "Faux site d'airdrop → « connecter » → « signer » → wallet vide.", ["approval", "signature", "seed-phrase"], ["wallet drainer"]],
  ["Phishing", "securite", "Imitation d'un site ou d'un service légitime pour voler tes accès.", "phantom-app.co au lieu du vrai domaine.", ["drainer", "faux-support"], ["hameçonnage"]],
  ["Faux support", "securite", "Escroc qui se fait passer pour le support d'un wallet ou d'un exchange, souvent en DM sur Telegram/Discord.", "Un « admin » t'écrit en privé pour t'aider : arnaque à 99 %.", ["seed-phrase", "phishing"]],
  ["Faux airdrop", "securite", "Faux cadeau de tokens qui sert à te faire signer une transaction malveillante.", "", ["airdrop", "drainer"]],
  ["Influenceur payé", "securite", "Influenceur rémunéré (en argent ou en tokens) pour promouvoir un projet, souvent sans le dire.", "", ["shill", "kol", "exit-liquidity"]],
  ["Signaux payants", "securite", "Groupes qui vendent des « calls » d'achat. Ils profitent souvent de tes achats pour vendre.", "« Abonnement VIP 99 €/mois, 10x garanti » = arnaque.", ["alpha", "pump-and-dump"]],
  ["Mint authority", "securite", "Droit de créer de nouveaux tokens. S'il est actif, le dev peut diluer la supply à l'infini.", "Mint authority non révoquée = drapeau rouge.", ["freeze-authority", "mint"]],
  ["Freeze authority", "securite", "Droit de geler les tokens d'un wallet (Solana). Actif = le dev peut bloquer ta revente.", "", ["mint-authority", "honeypot"]],
  ["Liquidité lockée", "securite", "Liquidité verrouillée pour une durée : le dev ne peut pas la retirer avant la fin du lock.", "Lock de 3 jours = protection quasi nulle.", ["lp-burn", "rug-pull"], ["LP lock", "liquidity lock"]],
  ["LP burn", "securite", "Les LP tokens ont été brûlés : la liquidité ne peut plus être retirée par personne.", "", ["liquidite-lockee", "lp", "burn"]],
  ["LP", "crypto", "Liquidity Provider (fournisseur de liquidité) ou LP token, le reçu de ta part dans un pool.", "", ["pool-de-liquidite", "lp-burn"]],
  ["Pool de liquidité", "crypto", "Réserve de deux tokens (ex. SOL/BONK) dans un smart contract, qui permet d'échanger sur un DEX.", "Le prix dépend du ratio entre les deux réserves.", ["dex", "liquidite", "price-impact"], ["pool", "liquidity pool"]],
  ["Âge du pool", "analyse", "Depuis combien de temps le pool existe. Un pool de quelques minutes = risque maximal.", "", ["pool-de-liquidite"], ["pool age"]],
  ["Taxe", "securite", "Pourcentage prélevé à l'achat/vente par certains contrats. Une taxe de vente élevée = honeypot déguisé.", "Taxe de vente 99 %.", ["honeypot"], ["tax"]],
  ["Audit", "securite", "Revue du code d'un contrat par une société. Utile, mais pas une garantie (et parfois faux).", "", ["smart-contract"]],
  ["Wash trading", "securite", "Faux volume créé en s'achetant/vendant à soi-même pour attirer l'attention.", "", ["volume"]],
  ["Address poisoning", "securite", "L'escroc t'envoie une transaction depuis une adresse qui ressemble à une des tiennes pour que tu la copies par erreur.", "", ["adresse", "phishing"]],
  ["2FA", "securite", "Double authentification : un second code en plus du mot de passe. Indispensable sur un CEX.", "", ["cex"]],
  ["Révocation", "securite", "Annuler une approval donnée à un contrat.", "", ["approval"]],
  // ── Analyse
  ["Bougie", "analyse", "Représentation du prix sur une période : ouverture, clôture, plus haut, plus bas.", "Bougie verte = clôture au-dessus de l'ouverture.", ["meche", "timeframe"], ["chandelier", "candle", "bougie japonaise"]],
  ["Mèche", "analyse", "Trait fin au-dessus/dessous d'une bougie : extrêmes atteints pendant la période.", "Longue mèche haute = rejet des acheteurs.", ["bougie"], ["wick", "ombre"]],
  ["Support", "analyse", "Zone de prix où les acheteurs ont tendance à revenir.", "Le prix rebondit trois fois sur 0,10 $.", ["resistance", "cassure"]],
  ["Résistance", "analyse", "Zone de prix où les vendeurs ont tendance à revenir.", "Le prix bute deux fois sur 0,15 $.", ["support", "cassure"]],
  ["Cassure", "analyse", "Quand le prix franchit nettement un support ou une résistance.", "", ["support", "resistance", "fakeout"], ["breakout"]],
  ["Fakeout", "analyse", "Fausse cassure : le prix franchit un niveau puis revient aussitôt.", "", ["cassure"]],
  ["Tendance", "analyse", "Direction générale du prix : haussière (plus hauts et plus bas croissants), baissière ou range.", "", ["support", "moyenne-mobile"], ["trend"]],
  ["Range", "analyse", "Le prix oscille entre un support et une résistance, sans tendance claire.", "", ["tendance"]],
  ["Moyenne mobile", "analyse", "Moyenne des prix sur N périodes, qui lisse le graphique. Indicateur en retard.", "MM20 : moyenne des 20 dernières bougies.", ["rsi", "tendance"], ["MA", "EMA", "SMA"]],
  ["RSI", "analyse", "Indicateur (0-100) de la vitesse des variations. >70 « suracheté », <30 « survendu ». Peu fiable seul sur un memecoin.", "Un memecoin peut rester en RSI 90 pendant des heures… puis s'écrouler.", ["moyenne-mobile"]],
  ["ATR", "analyse", "Average True Range : mesure la volatilité moyenne. Utile pour placer un stop-loss.", "", ["volatilite", "stop-loss"]],
  ["Momentum", "analyse", "Force d'un mouvement de prix.", "", ["rsi"]],
  ["Retracement", "analyse", "Recul temporaire du prix dans une tendance.", "", ["tendance"], ["pullback"]],
  ["Capitulation", "analyse", "Vente panique massive, souvent proche d'un creux.", "", ["bear-market"]],
  ["Confluence", "analyse", "Plusieurs signaux qui pointent dans le même sens (support + moyenne mobile + volume).", "", ["support", "moyenne-mobile"]],
  ["Tokenomics", "analyse", "L'économie d'un token : supply, distribution, émission, taxes.", "", ["supply", "top-holders"]],
  ["Unlock", "analyse", "Déblocage programmé de tokens (équipe, investisseurs) qui peuvent être vendus.", "", ["fdv", "tokenomics"]],
  ["Fiche DexScreener", "analyse", "Page d'un token sur DexScreener : prix, liquidité, volume, transactions, âge du pool, liens.", "", ["age-du-pool", "liquidite"], ["DexScreener"]],
]

export const GLOSSARY: Term[] = ROWS.map(([term, cat, def, example, related, aliases]) => ({
  slug: slugify(term), term, cat, def, example, related, aliases: aliases ?? [],
}))

export const GLOSSARY_BY_SLUG = new Map(GLOSSARY.map((t) => [t.slug, t]))

/** Resolve a word or alias to a term. */
export function findTerm(q: string) {
  const s = slugify(q)
  return GLOSSARY_BY_SLUG.get(s) ?? GLOSSARY.find((t) => t.aliases.some((a) => slugify(a) === s))
}

/** Accent/case-insensitive search across term, aliases and definition. Term matches rank first. */
export function searchGlossary(query: string, cat?: GlossaryCat | null) {
  const q = slugify(query)
  const pool = cat ? GLOSSARY.filter((t) => t.cat === cat) : GLOSSARY
  if (!q) return [...pool].sort((a, b) => a.term.localeCompare(b.term, "fr"))
  const scored = pool.map((t) => {
    const names = [t.term, ...t.aliases].map(slugify)
    let score = 0
    if (names.some((n) => n === q)) score = 100
    else if (names.some((n) => n.startsWith(q))) score = 60
    else if (names.some((n) => n.includes(q))) score = 40
    else if (slugify(t.def).includes(q)) score = 10
    return { t, score }
  })
  return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.t.term.localeCompare(b.t.term, "fr")).map((x) => x.t)
}
