import { describe, expect, it } from "vitest"
import { COURSES } from "@/content/course"
import { GLOSSARY, GLOSSARY_BY_SLUG, findTerm, searchGlossary } from "@/content/glossary"
import { parseInline } from "@/content/inline"
import { drawExam, scoreAnswers } from "@/lib/logic/exam"
import type { Block } from "@/content/types"

const texts = (b: Block) => ("text" in b ? [b.text] : "items" in b ? b.items : [])

describe("lexique", () => {
  it("contient au moins 150 termes uniques", () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(150)
    expect(new Set(GLOSSARY.map((t) => t.slug)).size).toBe(GLOSSARY.length)
  })
  it("termes liés valides", () => {
    for (const t of GLOSSARY) for (const r of t.related) expect(GLOSSARY_BY_SLUG.has(r), `${t.slug} → ${r}`).toBe(true)
  })
  it("recherche tolérante (accents, alias)", () => {
    expect(searchGlossary("liquidite")[0].term).toBe("Liquidité")
    expect(findTerm("SL")?.slug).toBe("stop-loss")
    expect(findTerm("rug")?.slug).toBe("rug-pull")
  })
})

describe("cours", () => {
  for (const c of Object.values(COURSES)) {
    it(`${c.level} : liens lexique et quiz valides`, () => {
      for (const m of c.modules) for (const l of m.lessons) {
        for (const b of l.blocks) for (const t of texts(b)) for (const tok of parseInline(t))
          if (tok.kind === "term") expect(findTerm(tok.ref), `${l.id}: ${tok.ref}`).toBeTruthy()
        for (const q of l.quiz) expect(q.answer).toBeLessThan(q.options.length)
      }
      for (const q of c.examBank) expect(q.answer).toBeLessThan(q.options.length)
      expect(c.modules.length).toBeGreaterThanOrEqual(4)
      expect(c.examBank.length).toBeGreaterThanOrEqual(c.examSize)
      expect(new Set(c.examBank.map((q) => q.id)).size).toBe(c.examBank.length)
      const all = JSON.stringify(c).toLowerCase()
      for (const banned of ["gagne de l'argent", "gagner de l'argent", "devenir riche", "revenus passifs"]) expect(all).not.toContain(banned)
    })
  }
  it("le module anti-arnaques existe au niveau Débutant", () => {
    expect(COURSES.debutant.modules.some((m) => m.slug === "anti-arnaques")).toBe(true)
  })
})

describe("examen", () => {
  const bank = COURSES.debutant.examBank
  it("tire n questions uniques et remappe la bonne réponse", () => {
    const ex = drawExam(bank, 20, 42)
    expect(ex).toHaveLength(20)
    expect(new Set(ex.map((q) => q.id)).size).toBe(20)
    for (const q of ex) {
      const orig = bank.find((b) => b.id === q.id)!
      expect(q.options[q.answer]).toBe(orig.options[orig.answer])
    }
  })
  it("est reproductible avec la même graine et varie sinon", () => {
    expect(drawExam(bank, 20, 7).map((q) => q.id)).toEqual(drawExam(bank, 20, 7).map((q) => q.id))
    expect(drawExam(bank, 20, 7).map((q) => q.id)).not.toEqual(drawExam(bank, 20, 8).map((q) => q.id))
  })
  it("score", () => {
    const ex = drawExam(bank, 5, 1)
    const s = scoreAnswers(ex, ex.map((q, i) => (i < 4 ? q.answer : (q.answer + 1) % q.options.length)))
    expect(s).toEqual({ correct: 4, total: 5, pct: 0.8 })
  })
})
