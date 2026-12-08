import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { CATEGORY, DESIGN, END, FAQ, OFFERS, PRICES, SLUG, START } from "@/app/omra-ramadan-25-jours/content"
import { visibleSections } from "@/lib/page-builder/design"
import { REVIEW_PAGE_KEYS } from "@/lib/review-pages"

const allText = JSON.stringify({ CATEGORY, DESIGN, OFFERS, FAQ })

describe("page « عمرة 25 يوم » (/omra-ramadan-25-jours)", () => {
  it("est une page arabe Omra au même rendu que /p/omra-ramadan-complet", () => {
    expect(CATEGORY.lang).toBe("ar")
    expect(CATEGORY.product).toBe("omra")
    expect(CATEGORY.slug).toBe(SLUG)
    expect(DESIGN.hero).toBe("split")
    expect(DESIGN.colors.custom).toBe("#003878")
    expect(visibleSections(DESIGN)).toEqual(expect.arrayContaining(["services", "offers", "conditions", "faq"]))
  })
  it("reprend exactement les données du propriétaire : période, hôtels, trois prix par personne", () => {
    expect(START).toBe("2027-02-17")
    expect(END).toBe("2027-03-15")
    expect(allText).toContain("10 رمضان")
    expect(allText).toContain("5 شوال")
    expect(allText).toContain("ميسان الملتزم")
    expect(allText).toContain("منازل الرحمة")
    expect(OFFERS.map((o) => Number(o.price))).toEqual([PRICES.quadruple, PRICES.triple, PRICES.double])
    expect(PRICES).toEqual({ quadruple: 5900, triple: 6200, double: 6500 })
    for (const o of OFFERS) expect(o.departure_date).toBe(START)
  })
  it("n'invente rien : ni places restantes, ni prix barré, ni nuits, ni compte à rebours, ni avis", () => {
    for (const o of OFFERS) {
      expect(o.seats_total).toBeNull()
      expect(o.price_before).toBeNull()
      expect(o.nights).toBeNull()
    }
    expect(DESIGN.deadline).toBe("")
    expect(DESIGN.testimonials).toHaveLength(0)
    expect(visibleSections(DESIGN)).not.toContain("testimonials")
    expect(REVIEW_PAGE_KEYS).not.toContain(SLUG) // pas d'avis visiteurs d'une autre page
    // prestations non confirmées pour cette offre : jamais annoncées comme incluses
    expect(allText).not.toMatch(/تأشيرة العمرة|طيران تونس|طيران مباشر|رحلة مباشرة|تخفيض|محدود جداً|بقي \d/)
    expect(allText).not.toMatch(/\d+\s*%/)
  })
  it("sans formulaire ni avis : contact direct WhatsApp (page en code, sans lecture en base)", () => {
    expect(DESIGN.cta.whatsapp).toBe(true)
    expect(DESIGN.cta.label).toBe("احجز مكانك الآن")
    expect(visibleSections(DESIGN)).not.toContain("form") // le bloc d'avis n'est rendu qu'avec le formulaire
    expect(JSON.stringify(FAQ)).not.toContain("النموذج")
    const page = readFileSync("app/omra-ramadan-25-jours/page.tsx", "utf8")
    expect(page).toContain("LandingView")
    expect(page).toMatch(/<LandingView[^>]*\sdirect\s*\/>/)
    expect(page).toContain("index: false")
    expect(page).not.toMatch(/withPublicOrg|lookupPublicCategory/)
  })
})
