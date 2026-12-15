import { describe, expect, it } from "vitest"
import { clientIp, createRateLimiter } from "@/lib/rate-limit"

describe("rate limiter", () => {
  it("allows up to the limit, then blocks until the window ends", () => {
    const check = createRateLimiter({ limit: 3, windowMs: 60_000 })
    expect([1, 2, 3].map(() => check("a", 0).ok)).toEqual([true, true, true])
    const blocked = check("a", 1_000)
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) expect(blocked.retryAfterSec).toBe(59)
    expect(check("b", 1_000).ok).toBe(true) // other IPs unaffected
    expect(check("a", 60_000).ok).toBe(true) // new window
  })

  it("bounds memory", () => {
    const check = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 2 })
    check("a", 0); check("b", 0); check("c", 0)
    expect(check("c", 0).ok).toBe(false)
  })

  it("reads the client IP from proxy headers", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4")
    expect(clientIp(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8")
  })
})
