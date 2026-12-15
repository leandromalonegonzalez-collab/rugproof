import { expect, test } from "@playwright/test"

test("compte démo : achat avec stop-loss, journal, vente", async ({ page }) => {
  await page.goto("/trading")
  await expect(page.getByTestId("fictive-banner").filter({ visible: true })).toBeVisible()
  await expect(page.getByTestId("risk-banner").filter({ visible: true }).first()).toBeVisible()
  await expect(page.getByTestId("equity")).toContainText("1 000")

  await page.getByTestId("pair-row").filter({ hasText: "WIF" }).first().click()
  await expect(page).toHaveURL(/\/trading\/solana\//)
  await expect(page.getByTestId("live-price").filter({ visible: true })).toBeVisible()
  await expect(page.getByTestId("price-chart").filter({ visible: true }).locator("canvas").first()).toBeVisible()

  const ticket = page.getByTestId("order-ticket").filter({ visible: true })
  // Without a reason the order is refused (journal is mandatory)
  await ticket.getByTestId("submit-order").click()
  await expect(ticket.getByRole("status")).toContainText("raison")

  // 200 $ = 20 % of capital → danger guardrail that must be acknowledged
  await ticket.getByLabel("Montant (USD fictifs)").fill("200")
  await ticket.getByLabel(/Pourquoi tu entres/).fill("Rebond sur support 1h, test du parcours")
  await expect(ticket.getByTestId("guardrails")).toContainText("20,0 %")
  await ticket.getByTestId("submit-order").click()
  await expect(ticket.getByRole("status")).toContainText("Coche la case")
  await ticket.getByLabel(/J'ai lu les alertes/).check()
  await ticket.getByTestId("submit-order").click()
  await expect(ticket.getByRole("status")).toContainText("Achat fictif exécuté")

  const position = page.getByTestId("position").filter({ visible: true })
  await expect(position).toHaveCount(1)
  await expect(position).toContainText("SL")

  // Sell half from the order ticket's "Vendre" tab
  await ticket.getByTestId("side-sell").click()
  await expect(ticket.getByTestId("sell-preview")).toContainText("Tu récupères")
  await ticket.getByRole("button", { name: "50 %" }).click()
  await ticket.getByTestId("submit-sell").click()
  await expect(ticket.getByRole("status")).toContainText("Vente fictive exécutée")
  await expect(position).toHaveCount(1)

  // Sell the rest from the positions panel
  await position.getByTestId("sell-all").click()
  await expect(page.getByTestId("position").filter({ visible: true })).toHaveCount(0)

  await page.goto("/trading")
  await expect(page.getByTestId("journal-entry").filter({ visible: true })).toHaveCount(3)
  await expect(page.getByTestId("stats").filter({ visible: true })).toContainText("100 %") // entries with stop
  await expect(page.getByTestId("cash")).not.toContainText("1 000,00")
})

test("onglet Graphique : graphique + ticket, changement de token, mémorise le dernier", async ({ page }) => {
  await page.goto("/trading/graphique")
  await expect(page.getByTestId("fictive-banner").filter({ visible: true })).toBeVisible()
  await expect(page.getByTestId("price-chart").filter({ visible: true }).locator("canvas").first()).toBeVisible()
  await expect(page.getByTestId("order-ticket").filter({ visible: true })).toBeVisible()
  await expect(page.getByTestId("token-header")).toContainText("Bonk")

  await page.getByRole("group", { name: "Choisir un token" }).getByRole("button", { name: "WIF" }).click()
  await expect(page.getByTestId("token-header")).toContainText("WIF")

  await page.reload()
  await expect(page.getByTestId("token-header")).toContainText("WIF")
})
