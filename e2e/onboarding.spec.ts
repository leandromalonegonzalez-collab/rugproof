import { expect, test } from "@playwright/test"

test("landing → onboarding → résultat → dashboard", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByTestId("risk-banner").first()).toBeVisible()
  await page.getByRole("link", { name: /Commencer gratuitement/ }).first().click()
  await expect(page).toHaveURL(/onboarding/)
  await expect(page.getByTestId("risk-banner").filter({ visible: true }).first()).toBeVisible()
  await page.getByLabel("Ton pseudo").fill("TestPrudent")
  await page.getByRole("button", { name: /C'est parti/ }).click()
  // Answer every question with the first option, except the goal: "devenir riche vite"
  let prev = ""
  for (let i = 0; i < 11; i++) {
    await expect(page.locator("legend").first()).not.toHaveText(prev)
    const legend = (await page.locator("legend").first().innerText()).trim()
    prev = legend
    if (/objectif/i.test(legend)) await page.getByRole("button", { name: /riche vite/ }).click()
    else await page.locator("fieldset button").first().click()
  }
  const result = page.getByTestId("onboarding-result")
  await expect(result).toContainText("Débutant")
  await expect(result.getByRole("alert")).toContainText("devenir riche vite")
  await page.getByRole("button", { name: /tableau de bord/ }).click()
  await expect(page.getByRole("heading", { name: /Salut TestPrudent/ })).toBeVisible()
})
