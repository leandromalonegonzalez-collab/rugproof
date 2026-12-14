import { describe, expect, it } from "vitest"
import { QUESTIONS, scoreOnboarding } from "@/lib/logic/onboarding"

const best = { experience: "advanced", crypto: "onchain", seed: "refuse", mcap: "b", stoploss: "b", drawdown: "plan", exposure: "zero", time: "3to7", goal: "prepare", lost: "no", scam: "no" }

describe("onboarding", () => {
  it("a une dizaine de questions", () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(10)
  })
  it("expert prudent", () => {
    const r = scoreOnboarding(best)
    expect(r.level).toBe("expert")
    expect(r.riskProfile).toBe("prudent")
    expect(r.path[0].href).toContain("anti-arnaques")
  })
  it("débutant complet", () => {
    const r = scoreOnboarding({ experience: "none", crypto: "none", seed: "unsure", mcap: "d", stoploss: "d" })
    expect(r.level).toBe("debutant")
  })
  it("une mauvaise réponse sur la seed phrase force le niveau Débutant", () => {
    expect(scoreOnboarding({ ...best, seed: "give" }).level).toBe("debutant")
  })
  it("« devenir riche vite » déclenche le message pédagogique", () => {
    const r = scoreOnboarding({ ...best, goal: "rich" })
    expect(r.flags).toContain("rich-quick")
    expect(r.messages[0]).toMatch(/riche vite/)
  })
  it("profil aventureux", () => {
    expect(scoreOnboarding({ ...best, drawdown: "average", exposure: "high", goal: "rich" }).riskProfile).toBe("aventureux")
  })
})
