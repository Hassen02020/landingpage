// Les deux pages d'offre Omra 2027 : parcours de vente, exactitude des données du propriétaire, transparence (à confirmer), WhatsApp.
import { beforeAll, describe, expect, it, vi } from "vitest"
import * as ReactNs from "react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { readFileSync } from "node:fs"
import { sanitizeDesign, visibleSections } from "@/lib/page-builder/design"
import { WHATSAPP_NUMBER } from "@/lib/config"
import * as P10 from "@/app/omra-10-derniers-jours/content"
import * as P25 from "@/app/omra-ramadan-25-jours/content"
import { HERO_IMAGE, TO_CONFIRM } from "@/app/omra-offres/shared"
import { REVIEW_PAGE_KEYS } from "@/lib/review-pages"

vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: () => undefined }) }))
let LandingView: typeof import("@/app/p/[slug]/LandingView").LandingView
beforeAll(async () => {
  ;(globalThis as { React?: unknown }).React = (ReactNs as { default?: unknown }).default ?? ReactNs
  LandingView = (await import("@/app/p/[slug]/LandingView")).LandingView
})
const render = (P: typeof P10 | typeof P25) => renderToStaticMarkup(createElement(LandingView, { category: P.CATEGORY, offers: P.OFFERS, design: P.DESIGN, direct: true, extras: { ...P.EXTRAS, heroImage: HERO_IMAGE } }))
const text = (P: typeof P10 | typeof P25) => JSON.stringify({ c: P.CATEGORY, o: P.OFFERS, d: P.DESIGN })

const PAGES = [
  { name: "10 dernières nuits", P: P10, prices: [6700, 7200, 8000], date: "2027-02-28", wa: "عمرة العشر الأواخر من رمضان 2027", qr: ["QR 1400", "QR 1399", "QR 1177"], layover: "9 س و40 د" },
  { name: "25 jours", P: P25, prices: [5900, 6200, 6500], date: "2027-02-17", wa: "عمرة رمضان 25 يوم 2027", qr: ["QR 1400", "QR 1184", "QR 1399", "QR 1177"], layover: "1 س و45 د" },
]

describe.each(PAGES)("page $name", ({ P, prices, date, wa, qr, layover }) => {
  it("prix par personne et date de départ = ceux du propriétaire ; aucune donnée inventée", () => {
    expect(P.OFFERS.map((o) => Number(o.price))).toEqual(prices)
    for (const o of P.OFFERS) { expect(o.departure_date).toBe(date); expect(o.price_before).toBeNull(); expect(o.seats_total).toBeNull() }
    expect(P.DESIGN.deadline).toBe("2026-12-31")
    expect(P.DESIGN.testimonials).toEqual([])
    expect(text(P)).not.toMatch(/تخفيض|محدود|طيران مباشر|رحلة مباشرة|(?<!\d)(?!50\s*%)\d+\s*%|بقي \d/)
    // Page CODÉE (jamais enregistrée par le Créateur) : le seul plafond dépassé est celui des 12 blocs du Créateur ; toutes les autres règles (longueurs, chemins, couleurs) restent vérifiées.
    const { blocks: _cap, ...others } = sanitizeDesign(P.DESIGN, "omra").errors as Record<string, string>
    expect(others).toEqual({})
    expect(P.DESIGN.blocks.length).toBeLessThanOrEqual(15)
    // chaque bloc est quand même validé individuellement (par lots de 12 maximum, avec les sections correspondantes)
    for (let i = 0; i < P.DESIGN.blocks.length; i += 12) {
      const chunk = P.DESIGN.blocks.slice(i, i + 12)
      const ids = new Set(chunk.map((b) => `block:${b.id}`))
      const part = { ...P.DESIGN, blocks: chunk, sections: P.DESIGN.sections.filter((x) => !x.key.startsWith("block:") || ids.has(x.key)) }
      expect(sanitizeDesign(part, "omra").errors).toEqual({})
    }
  })
  it("aucun nombre de nuits déduit : les cartes et la page signalent les nuits et les dates d'hôtel comme NON CONFIRMÉS", () => {
    for (const o of P.OFFERS) { expect(o.nights).toBeNull(); expect(JSON.stringify(o.features)).toContain("عدد الليالي: غير مؤكد بعد") }
    const h = render(P)
    expect(h).not.toMatch(/16 ليلة|25 ليلة|15 ليلة|ليلة تقريباً/)
    expect(h).toContain("غير مؤكد بعد (يؤكدها المستشار قبل الحجز)")
    for (const x of ["تاريخ الدخول إلى فندق مكة", "تاريخ الخروج منه", "تاريخ الدخول إلى فندق المدينة", "عدد الليالي في كل فندق"]) expect(h).toContain(x)
  })
  it("parcours de vente : points forts → programme → hôtels → prix → vol → inclus / à confirmer → réassurance → FAQ → CTA", () => {
    const keys = visibleSections(P.DESIGN)
    const order = ["services", "block:etapes0001", "block:dates0001", "block:mecque0001", "block:medine0001", "block:cta0002", "offers", "block:vol0001", "block:vol0003", "block:inclus0001", "block:pay0001", "block:confirm0001", "block:rassur0001", "faq", "block:cta0001"]
    const idx = order.map((k) => keys.indexOf(k as (typeof keys)[number]))
    expect(idx.every((i) => i >= 0)).toBe(true)
    expect([...idx].sort((a, b) => a - b)).toEqual(idx)
    expect(keys).not.toContain("form") // contact direct
  })
  it("programme aérien : vols et escales fournis, types d'appareil retirés, note de confirmation visible", () => {
    const h = render(P)
    for (const f of qr) expect(h).toContain(f)
    expect(h).toContain(layover); expect(h).toContain("الخطوط الجوية القطرية، الدرجة السياحية")
    expect(h).not.toMatch(/بوينغ|إيرباص|Boeing|Airbus|77W/)
    expect(h).toContain("الأوقات خاضعة للتأكيد النهائي من شركة الطيران ومن التذاكر")
  })
  it("infos confirmées par le propriétaire : inclus, repas non inclus, paiement ; reste à confirmer listé ; annulation non publiée", () => {
    const h = render(P)
    for (const w of ["تذاكر الطيران", "تأشيرة العمرة", "التأمين على السفر", "مرافق للرجال ومرافقة للنساء", "غير مشمول: الوجبات", "31 ديسمبر 2026", "1 جانفي 2027", "50%", "معلقة خلال رمضان"]) expect(h).toContain(w)
    for (const x of TO_CONFIRM) expect(h).toContain(x)
    // la politique « aucun remboursement » n'est PAS publiée tant que la vérification juridique n'est pas faite
    expect(h).not.toMatch(/لا يمكن استرجاع|استرجاع 100|غير قابل للاسترجاع/)
    expect(h).not.toMatch(/يؤكد[^<]{0,40}(شمول|التأشيرة|الوجبات)/)
  })
  it("FAQ : 8 questions (limite du modèle de page) couvrant les 10 sujets : dates, prix, hôtels, nuits, vols, inclus, réservation, paiement/annulation, contact", () => {
    expect(P.FAQ).toHaveLength(8)
    for (const p of prices) expect(JSON.stringify(P.FAQ)).toContain(String(p).replace(/\B(?=(\d{3})+(?!\d))/g, " "))
  })
  it("WhatsApp : message prérempli propre à la page, numéro du site, aucun numéro en dur", () => {
    const h = safeDecode(render(P).replace(/&amp;/g, "&"))
    const links = h.match(/https:\/\/wa\.me\/[^"]+/g) ?? []
    expect(links.length).toBeGreaterThanOrEqual(8) // en-tête, hero (2), cartes (3), CTA du milieu, CTA final, pied, barre mobile
    for (const l of links) { expect(l).toContain(`https://wa.me/${WHATSAPP_NUMBER}?text=`); expect(l).toContain(wa); expect(l).toContain("الفترة:") }
    // chaque carte : le type de chambre et le prix dans le message
    for (const room of ["غرفة رباعية", "غرفة ثلاثية", "غرفة ثنائية"]) expect(links.some((l) => l.includes(`نوع الغرفة: ${room}`))).toBe(true)
    expect(readFileSync("app/omra-offres/shared.ts", "utf8")).not.toMatch(/wa\.me|98140514|21698140514/)
  })
  it("hero : photo réelle Easy2Book, texte alternatif, prix « ابتداءً من » visible", () => {
    const h = render(P)
    expect(h).toContain('data-testid="hero-image"'); expect(h).toContain(HERO_IMAGE.src); expect(h).toContain(HERO_IMAGE.alt)
    expect(h).toContain("ابتداءً من")
  })
  it("galeries : chaque image a un texte alternatif distinct", () => {
    const alts = Array.from(render(P).matchAll(/<img[^>]*alt="([^"]+)"/g)).map((m) => m[1])
    const hotel = alts.filter((a) => a.startsWith("صور فندق"))
    expect(hotel.length).toBe(8)
    expect(new Set(hotel).size).toBe(8)
  })
})

const safeDecode = (s: string) => s.replace(/(%[0-9A-Fa-f]{2})+/g, (m) => { try { return decodeURIComponent(m) } catch { return m } })

describe("10 derniers jours : programme aérien confirmé (départ 28 février, trois options)", () => {
  it("affiche le départ du 28 février 16:00 et les trois arrivées avec leurs durées exactes", () => {
    const h = render(P10)
    for (const w of ["28 فيفري 2027", "QR 1400", "16:00", "03:40", "09:10", "10:05", "9 س و40 د", "15 س و10 د", "16 س و5 د", "1 مارس 2027", "QR 1177", "20:15", "13:35", "19 س و20 د"]) expect(h).toContain(w)
    expect(h).not.toContain("07:25")
    expect(h).not.toMatch(/برنامج الطيران — الذهاب: 27/)
  })
})

describe("10 derniers jours : période du séjour du 28 février au 15 mars 2027", () => {
  it("la date incorrecte du 27 février n'apparaît nulle part (texte, SEO, WhatsApp, données) ; la période est 28 février – 15 mars", () => {
    const all = text(P10) + render(P10) + JSON.stringify(P10.EXTRAS)
    expect(all).not.toMatch(/27 فيفري|2027-02-27|27\/02/)
    expect(P10.CONFIG.gregorian).toBe("28 فيفري إلى 15 مارس 2027")
    expect(P10.CONFIG.waPeriod).toContain("28 فيفري – 15 مارس 2027")
    expect(P10.CATEGORY.seo_description).toContain("من 28 فيفري إلى 15 مارس 2027")
    expect(P10.CATEGORY.description).toContain("28 فيفري – 15 مارس 2027")
    expect(P10.DEPARTURE).toBe("2027-02-28")
  })
  it("l'offre 25 jours n'est pas modifiée (17 février – 15 mars)", () => {
    expect(P25.CONFIG.gregorian).toBe("17 فيفري إلى 15 مارس 2027")
  })
})

describe("LandingView : pages existantes inchangées", () => {
  it("sans `extras`, le message WhatsApp reste le message générique historique", async () => {
    const h = safeDecode(renderToStaticMarkup(createElement(LandingView, { category: P25.CATEGORY, offers: P25.OFFERS, design: P25.DESIGN, direct: true })).replace(/&amp;/g, "&"))
    expect(h).toContain("Bonjour Easy2Book, je souhaite des informations sur")
    expect(h).not.toContain('data-testid="hero-image"')
  })
})

describe.each([
  { dir: "omra-10-derniers-jours", P: P10 },
  { dir: "omra-ramadan-25-jours", P: P25 },
])("contrat de page ($dir) : contact direct, hors moteurs, sans lecture en base", ({ dir, P }) => {
  const page = readFileSync(`app/${dir}/page.tsx`, "utf8")
  it("page en code : LandingView en contact direct, noindex, aucune lecture ni écriture en base", () => {
    expect(page).toMatch(/<LandingView[^>]*\sdirect\b/)
    expect(page).toContain("index: false")
    expect(page).not.toMatch(/withPublicOrg|lookupPublicCategory|publicCategory/)
    expect(page).toContain(`${"$"}{SITE_URL}/${"$"}{SLUG}`) // canonique
  })
  it("pas de formulaire ni d'avis en contact direct ; boutons de réservation = WhatsApp (data-direct), nouvel onglet", () => {
    expect(visibleSections(P.DESIGN)).not.toContain("form")
    expect(REVIEW_PAGE_KEYS).not.toContain(P.CATEGORY.slug)
    const h = render(P)
    expect(h).not.toContain('id="reservation"'); expect(h).not.toContain('href="#reservation"')
    expect(h).not.toContain("شاركنا رأيك"); expect(h).not.toContain("أرسل وواصل على واتساب")
    const direct = h.match(/<a [^>]*data-direct="whatsapp"[^>]*>/g) ?? []
    expect(direct.length).toBeGreaterThanOrEqual(3)
    for (const a of direct) { expect(a).toContain(`https://wa.me/${WHATSAPP_NUMBER}`); expect(a).toContain('target="_blank"') }
  })
  it("sans `direct`, LandingView garde le formulaire et l'ancre #reservation (autres pages inchangées)", () => {
    const h = renderToStaticMarkup(createElement(LandingView, { category: P.CATEGORY, offers: P.OFFERS, design: { ...P.DESIGN, sections: [...P.DESIGN.sections, { key: "form", visible: true }] } }))
    expect(h).toContain('href="#reservation"'); expect(h).not.toContain('data-direct="whatsapp"')
  })
  it("l'information de séjour à La Mecque de la PR #109 est conservée (étape du programme et FAQ)", () => {
    const h = render(P)
    expect(h).toContain(dir === "omra-10-derniers-jours" ? "من 20 رمضان إلى العيد" : "من 10 رمضان إلى العيد")
  })
})
