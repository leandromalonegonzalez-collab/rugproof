import { expect, test } from "@playwright/test"

const LEGAL = [
  ["/legal/mentions-legales", /Mentions légales/],
  ["/legal/cgu", /Conditions générales/],
  ["/legal/confidentialite", /confidentialité/i],
  ["/legal/risques", /risques/i],
] as const

for (const [path, title] of LEGAL) {
  test(`page légale ${path}`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title)
  })
}

test("profil : pseudo, export JSON et effacement", async ({ page }) => {
  await page.goto("/profil")
  await page.getByLabel(/Pseudo/).fill("testeur")
  await page.getByRole("button", { name: "Enregistrer" }).click()
  await expect(page.getByRole("status")).toContainText("Pseudo enregistré")

  const download = page.waitForEvent("download")
  await page.getByTestId("export-data").click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^rugproof-donnees-.*\.json$/)

  await page.getByTestId("erase-data").click()
  await page.getByTestId("confirm-erase").click()
  await expect(page.getByLabel(/Pseudo/)).toHaveValue("")
})
