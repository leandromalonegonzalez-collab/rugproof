import { describe, expect, it } from "vitest"
import { examPassed, isLevelUnlocked, rankFor, updateStreak, nextLevel } from "@/lib/logic/levels"

describe("niveaux", () => {
  it("examen réussi à partir de 80 %", () => {
    expect(examPassed(16, 20)).toBe(true)
    expect(examPassed(15, 20)).toBe(false)
    expect(examPassed(0, 0)).toBe(false)
  })
  it("déverrouillage par examen ou niveau de départ", () => {
    expect(isLevelUnlocked("debutant", null, {})).toBe(true)
    expect(isLevelUnlocked("intermediaire", null, {})).toBe(false)
    expect(isLevelUnlocked("intermediaire", null, { debutant: true })).toBe(true)
    expect(isLevelUnlocked("expert", "intermediaire", { debutant: true })).toBe(false)
    expect(isLevelUnlocked("expert", "expert", {})).toBe(true)
    expect(nextLevel("expert")).toBeNull()
  })
  it("rang selon l'XP", () => {
    expect(rankFor(0).title).toBe("Cible facile")
    const r = rankFor(200)
    expect(r.index).toBe(1)
    expect(r.toNext).toBe(100)
    expect(rankFor(99999).nextTitle).toBeNull()
  })
})

describe("série de jours", () => {
  const s0 = { count: 0, last: null, best: 0 }
  it("démarre, continue, se casse", () => {
    const a = updateStreak(s0, "2026-12-01")
    expect(a.count).toBe(1)
    const b = updateStreak(a, "2026-12-02")
    expect(b.count).toBe(2)
    expect(updateStreak(b, "2026-12-02").changed).toBe(false)
    const c = updateStreak(b, "2026-12-05")
    expect(c.count).toBe(1)
    expect(c.best).toBe(2)
  })
  it("passe les changements de mois", () => {
    expect(updateStreak({ count: 4, last: "2026-02-28", best: 4 }, "2026-03-01").count).toBe(5)
  })
})
