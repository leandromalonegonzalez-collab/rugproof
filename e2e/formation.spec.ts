import { expect, test } from "@playwright/test"

test("leçon : tooltip du lexique, quiz et XP", async ({ page }) => {
  await page.goto("/formation/debutant/anti-arnaques/rug-pull")
  await expect(page.getByRole("heading", { level: 1, name: "Le rug pull" })).toBeVisible()
  await page.locator("button[data-term='rug-pull']").first().click()
  await expect(page.getByRole("dialog")).toContainText("Arnaque où les créateurs retirent la liquidité")
  await page.keyboard.press("Escape")
  for (const q of await page.getByTestId("question").all()) await q.getByRole("button").first().click()
  await page.getByRole("button", { name: "Valider mes réponses" }).click()
  await expect(page.getByTestId("lesson-done")).toBeVisible()
  await expect(page.getByTitle("Points d'expérience")).not.toHaveText(/^0 XP/)
})

test("lexique : recherche instantanée sans accents", async ({ page }) => {
  await page.goto("/lexique")
  const terms = page.getByTestId("term")
  expect(await terms.count()).toBeGreaterThanOrEqual(150)
  await page.getByLabel("Rechercher un terme").fill("liquidite")
  await expect(terms.first()).toContainText("Liquidité")
})

test("examen : tirage, correction et explications", async ({ page }) => {
  await page.goto("/formation/debutant/examen")
  await page.getByRole("button", { name: "Commencer l'examen" }).click()
  const qs = page.getByTestId("question")
  await expect(qs).toHaveCount(20)
  for (const q of await qs.all()) await q.getByRole("button").first().click()
  await page.getByRole("button", { name: "Valider l'examen" }).click()
  await expect(page.getByTestId("exam-result")).toBeVisible()
  await expect(page.getByRole("status").filter({ hasText: /Exact|Pas tout à fait/ }).first()).toBeVisible()
})

test("checklist anti-rug : un rouge critique = stop", async ({ page }) => {
  await page.goto("/anti-arnaques")
  await page.getByRole("group", { name: "Mint authority révoquée" }).getByRole("button", { name: /Rouge/ }).click()
  await expect(page.getByTestId("checklist-verdict")).toContainText("Passe ton chemin")
})
