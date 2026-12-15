import { expect, test } from "@playwright/test"

test("Entrée ou pas ? : 5 manches notées puis score", async ({ page }) => {
  await page.goto("/jeux/entree-ou-pas")
  await page.getByTestId("start-game").click()
  for (let i = 0; i < 5; i++) {
    await expect(page.getByTestId("game-chart").locator("canvas").first()).toBeVisible()
    const group = page.getByRole("group", { name: "Ta décision" })
    await group.getByRole("button").first().click() // Acheter or Garder
    await page.getByTestId("validate").click()
    await expect(page.getByTestId("round-outcome")).toContainText("/ 100")
    await expect(page.getByTestId("correction")).toContainText("Stop-loss à")
    await page.getByTestId("next-round").click()
  }
  await expect(page.getByTestId("game-result")).toContainText("/ 500")
})

test("Scam ou pas ? : 10 situations avec explication", async ({ page }) => {
  await page.goto("/jeux/scam-ou-pas")
  await page.getByTestId("start-game").click()
  for (let i = 0; i < 10; i++) {
    await page.getByRole("button", { name: /Scam$/ }).click()
    await expect(page.getByRole("status")).toBeVisible()
    await page.getByTestId("next-scenario").click()
  }
  await expect(page.getByTestId("game-result")).toContainText("/ 10")
  await page.goto("/jeux")
  await expect(page.getByTestId("game-card").filter({ hasText: "Scam" })).toContainText("1 partie")
})

test("Calcul de position : correction expliquée", async ({ page }) => {
  await page.goto("/jeux/calcul-position")
  await page.getByTestId("start-game").click()
  await page.getByLabel("Taille de position en dollars").fill("1")
  await page.getByRole("button", { name: "Valider" }).click()
  await expect(page.getByRole("status")).toContainText("Risque max")
})

test("Replay : achat avec stop puis fin de séance notée", async ({ page }) => {
  await page.goto("/jeux/replay")
  await page.getByTestId("start-game").click()
  await page.getByTestId("replay-buy").click()
  await expect(page.getByRole("status")).toContainText("stop")
  await page.getByRole("button", { name: "×10" }).click()
  await page.getByTestId("play").click()
  await page.waitForTimeout(1500)
  await page.getByRole("button", { name: "Terminer" }).click()
  await expect(page.getByTestId("game-result")).toContainText("/ 100")
})

test("Labo des bots : séance commentée puis test sur 30 séances", async ({ page }) => {
  await page.goto("/jeux")
  await page.getByTestId("bot-lab-card").click()
  await expect(page).toHaveURL(/labo-bots/)
  await page.getByTestId("bot-hasard").click()
  await page.getByTestId("bot-launch").click()
  await expect(page.getByTestId("game-chart").locator("canvas").first()).toBeVisible()
  await page.getByTestId("bot-skip").click()
  await expect(page.getByTestId("bot-summary")).toContainText("Une séance ne prouve rien")
  await page.getByTestId("bot-robust").click()
  await expect(page.getByTestId("bot-robust-result")).toContainText("/30 séances")
})
