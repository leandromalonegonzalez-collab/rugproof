This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Bot Telegram « Rugproof Alertes »

Le bot analyse un token (adresse, lien DexScreener ou ticker) et signale les signaux d'arnaque : liquidité faible, presque aucun échange en 24 h, pool récent, quasi aucune vente (honeypot possible), copies sous le même nom. Il réutilise `src/lib/logic/risk.ts`, la même logique que les badges de l'app. Contenu éducatif, aucune transaction.

- Webhook : `src/app/api/telegram/route.ts` (vérifie l'en-tête `X-Telegram-Bot-Api-Secret-Token`).
- Logique : `src/lib/telegram/` (testée dans `tests/telegram.test.ts`).

Mise en route :

1. Créer le bot avec [@BotFather](https://t.me/BotFather) (`/newbot`) et récupérer son token.
2. Dans Vercel, ajouter `TELEGRAM_BOT_TOKEN` (le token) et `TELEGRAM_WEBHOOK_SECRET` (une chaîne aléatoire, lettres, chiffres, `_` et `-`), puis redéployer.
3. Ouvrir une fois `https://<domaine>/api/telegram/setup?key=<TELEGRAM_WEBHOOK_SECRET>` : ça enregistre le webhook et le menu de commandes.
