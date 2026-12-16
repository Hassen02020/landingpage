import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { PROMO_DEADLINE, PROMO_NOTE_AR } from "@/lib/promo-alert"
import { deadlineTime } from "@/app/p/[slug]/Countdown"

describe("alerte promo : confirmation avant le 31/12/2026, premier arrivé premier servi", () => {
  it("date limite = fin du 31 décembre 2026 (heure de Tunis)", () => {
    expect(PROMO_DEADLINE).toBe("2026-12-31")
    expect(deadlineTime(PROMO_DEADLINE)).toBe(Date.parse("2026-12-31T23:59:59+01:00"))
  })
  it("le message reprend la demande : غرف محدودة جداً · فترة محدودة · 31 ديسمبر 2026 · الأسبقية", () => {
    for (const k of ["غرف محدودة جداً", "فترة محدودة", "31 ديسمبر 2026", "الأسبقية لمن يحجز أولاً"]) expect(PROMO_NOTE_AR).toContain(k)
  })
  it("l'alerte est branchée sur le hub, /omra et les pages d'offre (LandingView)", () => {
    for (const f of ["app/omra-offres-2027/HubView.tsx", "app/omra/OmraView.tsx"]) {
      const s = readFileSync(f, "utf8")
      expect(s, f).toContain("PROMO_NOTE_AR")
      expect(s, f).toContain("<Countdown")
    }
    expect(readFileSync("app/p/[slug]/LandingView.tsx", "utf8")).toContain("PROMO_NOTE_AR")
  })
})

describe("pages d'offre Omra : lien de retour vers l'accueil des offres", () => {
  it("LandingView affiche « العودة إلى كل العروض » vers /omra-offres-2027 pour les offres Omra (hors aperçu)", () => {
    const s = readFileSync("app/p/[slug]/LandingView.tsx", "utf8")
    expect(s).toContain('href="/omra-offres-2027"')
    expect(s).toContain("العودة إلى كل العروض")
    expect(s).toMatch(/!preview && category\.product === "omra"/)
  })
})
