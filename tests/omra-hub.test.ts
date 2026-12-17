import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { HUB_OFFERS, HUB_SLUG } from "@/app/omra-offres-2027/offers"
import { CONFIG as C25 } from "@/app/omra-ramadan-25-jours/content"
import { CONFIG as C10 } from "@/app/omra-10-derniers-jours/content"

const byId = (id: string) => HUB_OFFERS.find((o) => o.id === id)!

describe("page centrale /omra-offres-2027", () => {
  it("présente exactement six offres, dans l'ordre demandé", () => {
    expect(HUB_OFFERS.map((o) => o.name)).toEqual(["عرض شهر كامل بمكة", "عرض 25 يوم", "عرض العشر الأواخر", "عرض شوال", "عرض شوال VIP مع دبي", "عرض حسب الطلب"])
    expect(HUB_SLUG).toBe("omra-offres-2027")
  })
  it("relie les pages réelles et n'invente aucune route", () => {
    expect(byId("mois-complet").href).toBe("/p/omra-ramadan-complet")
    expect(byId("25-jours").href).toBe("/omra-ramadan-25-jours")
    expect(byId("10-derniers-jours").href).toBe("/omra-10-derniers-jours")
    expect(byId("sur-mesure").href).toBe("/omra-sur-mesure")
    expect(byId("chawwal-normal").href).toBe("/p/omra-chawwal")
    expect(byId("chawwal").href).toBe("/p/omra-chawwal-vip")
    for (const r of ["omra-ramadan-25-jours", "omra-10-derniers-jours", "omra-sur-mesure"]) expect(existsSync(`app/${r}/page.tsx`)).toBe(true)
  })
  it("Chawwal VIP : lien vers la page dédiée, départ provisoire du 18 mars et prix 5 900 « للشخص »", () => {
    const o = byId("chawwal")
    expect(o.href).toBe("/p/omra-chawwal-vip")
    expect(o.fromPrice).toBe(5900)
    expect(o.priceNote).toBe("للشخص")
    expect(o.period).toContain("18 مارس 2027")
    expect(o.period).toContain("مؤقت")
    expect(o.badge).toBe("VIP")
    expect(o.image).toBe("/omra-hub/elaf-kinda-vip.webp")
    expect(o.imageAlt).not.toBe("")
  })
  it("prix lus à la source : pages à code (même valeurs) et catalogue pour le mois complet", () => {
    expect(byId("25-jours").fromPrice).toBe(C25.prices.quad)
    expect(byId("10-derniers-jours").fromPrice).toBe(C10.prices.quad)
    expect(byId("mois-complet").fromPrice).toBe(5900) // landing_offers, 09/12/2026
    expect(byId("sur-mesure").fromPrice).toBeNull() // page « sur devis »
  })
  it("« للشخص » seulement là où la page de l'offre le confirme", () => {
    expect(byId("25-jours").priceNote).toBe("للشخص")
    expect(byId("10-derniers-jours").priceNote).toBe("للشخص")
    expect(byId("mois-complet").priceNote).not.toMatch(/للشخص/)
  })
  it("10 derniers jours : seul le départ du 28 février est affiché (pas la période contradictoire de la page)", () => {
    expect(byId("10-derniers-jours").period).toContain("28 فيفري 2027")
    expect(byId("10-derniers-jours").period).not.toContain("27 فيفري")
  })
  it("les images existent dans public/", () => {
    for (const o of HUB_OFFERS) if (o.image) expect(existsSync(`public${o.image}`)).toBe(true)
  })
  it("la page est noindex, canonique, Open Graph, une seule H1", () => {
    const page = readFileSync("app/omra-offres-2027/page.tsx", "utf8")
    expect(page).toContain("index: false")
    expect(page).toContain("alternates")
    expect(page).toContain("openGraph")
    const view = readFileSync("app/omra-offres-2027/HubView.tsx", "utf8")
    expect(view.match(/<h1[ >]/g)).toHaveLength(1)
    expect(view).toContain("اكتشف العرض")
  })
  it("pas d'appel au CRM : aucun prospect créé par un clic", () => {
    const view = readFileSync("app/omra-offres-2027/HubView.tsx", "utf8")
    expect(view).not.toMatch(/api\/leads|ingestExternalLead/)
  })
  it("hub : en-tête du site avec logo, et prix isolés en LTR pour que les chiffres ne soient pas inversés en arabe", () => {
    const v = readFileSync("app/omra-offres-2027/HubView.tsx", "utf8")
    expect(v).toContain("SiteHeader")
    expect(v).toMatch(/<span dir="ltr">\{money\(offer\.fromPrice\)\}<\/span>/)
  })
  it("hub : pied de page commun du site (réseaux sociaux, contact, mentions légales)", () => {
    const v = readFileSync("app/omra-offres-2027/HubView.tsx", "utf8")
    expect(v).toContain("SiteFooter")
    expect(v).toContain('lang="ar"')
    expect(v).not.toContain("سياسة الخصوصية</Link>")
  })
  it("hub : vidéo hébergée sur le site (mp4 + affiche), chargée à la lecture", () => {
    const v = readFileSync("app/omra-offres-2027/HubView.tsx", "utf8")
    expect(v).toContain('src="/omra-offres-2027.mp4"')
    expect(v).toContain('preload="none"')
    expect(existsSync("public/omra-offres-2027.mp4")).toBe(true)
    expect(existsSync("public/omra-offres-2027-poster.webp")).toBe(true)
  })
  it("Chawwal normal (4 800, 15 mars) et Chawwal VIP (5 900) sont deux cartes distinctes, sans prix partagé", () => {
    const n = byId("chawwal-normal")
    const v = byId("chawwal")
    expect(n.href).toBe("/p/omra-chawwal")
    expect(n.fromPrice).toBe(4800)
    expect(n.period).toContain("15 مارس 2027")
    expect(v.href).toBe("/p/omra-chawwal-vip")
    expect(v.fromPrice).toBe(5900)
    expect(n.href).not.toBe(v.href)
  })
  it("cartes VIP et sur mesure : images dédiées (photo Elaf Kinda, visuel sur mesure) avec texte alternatif", () => {
    expect(byId("chawwal").image).toBe("/omra-hub/elaf-kinda-vip.webp")
    expect(byId("sur-mesure").image).toBe("/omra-hub/sur-mesure.webp")
    expect(byId("sur-mesure").imageAlt).not.toBe("")
    expect(existsSync("public/omra-hub/sur-mesure.webp")).toBe(true)
  })
  it("Chawwal normal : photo de l'hôtel Almassa Dar Alfaiezeen, nom de l'hôtel cohérent avec la photo", () => {
    const n = byId("chawwal-normal")
    expect(n.image).toBe("/omra-hub/chawwal-normal.webp")
    expect(n.imageAlt).toContain("ALMASSA DAR ALFAIEZEEN")
    expect(n.description).toContain("المآسة دار الفائزين")
    expect(n.description).not.toContain("أرائك")
    expect(existsSync("public/omra-hub/chawwal-normal.webp")).toBe(true)
  })
})
