// Page codée « عمرة العشر الأواخر » (/omra-10-derniers-jours) : données fournies par le propriétaire uniquement, contact direct WhatsApp sans formulaire.
import { beforeAll, describe, expect, it, vi } from "vitest"
import * as ReactNs from "react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { sanitizeDesign } from "@/lib/page-builder/design"
import { WHATSAPP_NUMBER } from "@/lib/config"
import { CATEGORY, DESIGN, NIGHTS, OFFERS, SLUG } from "@/app/omra-10-derniers-jours/content"

vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: () => undefined }) }))
let LandingView: typeof import("@/app/p/[slug]/LandingView").LandingView
beforeAll(async () => {
  ;(globalThis as { React?: unknown }).React = (ReactNs as { default?: unknown }).default ?? ReactNs
  LandingView = (await import("@/app/p/[slug]/LandingView")).LandingView
})
const render = (direct: boolean) => renderToStaticMarkup(createElement(LandingView, { category: CATEGORY, offers: OFFERS, design: DESIGN, direct }))

describe("page « عمرة العشر الأواخر »", () => {
  it("prix par personne et dates = ceux fournis", () => {
    expect(CATEGORY.name).toBe("عمرة العشر الأواخر")
    expect(OFFERS.map((o) => [o.name, o.price])).toEqual([["غرفة رباعية", 6700], ["غرفة ثلاثية", 7200], ["غرفة ثنائية", 8000]])
    for (const o of OFFERS) { expect(o.departure_date).toBe("2027-02-27"); expect(o.nights).toBe(NIGHTS); expect(o.seats_total).toBeNull(); expect(o.price_before).toBeNull() }
    expect((Date.UTC(2027, 2, 15) - Date.UTC(2027, 1, 27)) / 86400000).toBe(NIGHTS) // 27/02 → 15/03/2027
  })
  it("rien d'inventé : ni vidéo, ni échéance, ni témoignage, ni vol annoncé, ni places limitées", () => {
    expect(DESIGN.deadline).toBe(""); expect(DESIGN.testimonials).toEqual([]); expect(DESIGN.blocks.some((b) => b.type === "video")).toBe(false)
    expect(JSON.stringify({ CATEGORY, OFFERS, DESIGN })).not.toMatch(/طيران تونس|طيران مباشر|محدود/)
    expect(sanitizeDesign(DESIGN, "omra").errors).toEqual({})
  })
  it("rendu : RTL, deux hôtels, trois prix, conditions, FAQ ; sans formulaire, sans avis, sans compte à rebours", () => {
    const h = render(true)
    expect(h).toContain('dir="rtl"'); expect(h).toContain("فندق ميسان الملتزم"); expect(h).toContain("فندق منازل الرحمة")
    for (const v of ["6", "7", "8"]) expect(h).toMatch(new RegExp(`${v}[\\s\\u00a0\\u202f.,]?[0-9]00`))
    expect(h).toContain('data-testid="services"'); expect(h).toContain('data-testid="conditions"')
    expect(h).not.toContain('id="reservation"'); expect(h).not.toContain('href="#reservation"')
    expect(h).not.toContain("شاركنا رأيك"); expect(h).not.toContain("أرسل وواصل على واتساب")
    expect(h).not.toContain('data-testid="testimonials"'); expect(h).not.toContain('data-testid="block-video"')
  })
  it("contact direct : « احجز مكانك الآن » et « احجز هذا العرض » ouvrent WhatsApp (numéro du site), nouvel onglet", () => {
    const h = render(true)
    const direct = h.match(/<a [^>]*data-direct="whatsapp"[^>]*>/g) ?? []
    expect(direct.length).toBeGreaterThanOrEqual(2) // en-tête + bouton principal (le reste dépend du rendu)
    for (const a of direct) { expect(a).toContain(`https://wa.me/${WHATSAPP_NUMBER}`); expect(a).toContain('target="_blank"') }
    expect(h).toContain("احجز مكانك الآن")
    const offerLinks = h.match(/<a [^>]*href="https:\/\/wa\.me\/[^"]*"[^>]*>احجز هذا العرض<\/a>/g) ?? []
    expect(offerLinks).toHaveLength(3)
  })
  it("sans `direct`, LandingView garde le formulaire et l'ancre #reservation (autres pages inchangées)", () => {
    const h = render(false)
    expect(h).toContain('href="#reservation"'); expect(h).not.toContain('data-direct="whatsapp"')
  })
  it("adresse dédiée, distincte de la page existante", () => { expect(SLUG).toBe("omra-10-derniers-jours"); expect(SLUG).not.toBe("omra-ramadan-complet") })
})
