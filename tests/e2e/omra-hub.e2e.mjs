// Test navigateur de la page centrale /omra-offres-2027 — à lancer contre `npm start` :
//   npm run build && bash tests/e2e/run-public.sh tests/e2e/omra-hub.e2e.mjs
//   CAPTURE_DIR=docs/captures-hub-omra-2027 pour enregistrer les captures d'écran.
import { createRequire } from "node:module"
import { mkdirSync } from "node:fs"
const { chromium } = createRequire(import.meta.url)("playwright")

const BASE = process.argv[2] || "http://localhost:3456"
const CAP = process.env.CAPTURE_DIR
if (CAP) mkdirSync(CAP, { recursive: true })
let failed = 0
const check = (name, ok) => { if (!ok) failed++; console.log(`${ok ? "✓" : "✗"} ${name}`) }

const browser = await chromium.launch()
const ctx = await browser.newContext({ locale: "ar-TN" })
const thirdParty = []
const api = []
await ctx.route(/^https:\/\/(connect\.facebook\.net|www\.facebook\.com|analytics\.tiktok\.com)\//, (r) => { thirdParty.push(r.request().url()); r.fulfill({ body: "" }) })
await ctx.route(/^https:\/\/wa\.me\//, (r) => r.fulfill({ body: "wa" }))
const page = await ctx.newPage()
const jsErrors = []
page.on("pageerror", (e) => jsErrors.push(String(e)))
// /_vercel/insights/script.js n'existe qu'une fois déployé sur Vercel : son absence en local n'est pas une erreur de la page
page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|_vercel\/insights/.test(m.text())) jsErrors.push(m.text()) })
const leads = []
page.on("request", (r) => {
  if (r.url().includes("/api/track")) api.push(JSON.parse(r.postData() || "{}"))
  if (r.url().includes("/api/leads")) leads.push(r.url())
})

const URL_ADS = `${BASE}/omra-offres-2027?utm_source=facebook&utm_medium=paid&utm_campaign=hub_e2e&utm_content=carte&fbclid=FB_HUB`
await page.goto(URL_ADS, { waitUntil: "networkidle" })

// structure et SEO
check("une seule balise H1 « عروض العمرة 2027 »", (await page.locator("h1").count()) === 1 && (await page.locator("h1").innerText()).trim() === "عروض العمرة 2027")
check("header du site : logo et lien d'accueil", (await page.locator("header img[src*=\"logo\"], header img").count()) >= 1 && (await page.locator("header a[href=\"/\"]").count()) >= 1)
check("pied de page : liens réseaux sociaux officiels", (await page.locator('footer a[href*="facebook.com/Easy2Bookplateforme"]').count()) === 1 && (await page.locator('footer a[href*="instagram.com/easy2book.2025"]').count()) === 1 && (await page.locator('footer a[href*="tiktok.com/@easy2book"]').count()) === 1)
check("sous-titre présent", (await page.locator("h1 + p").innerText()).includes("اختر برنامج العمرة الذي يناسبك"))
check("RTL arabe", (await page.locator("main").evaluate((m) => getComputedStyle(m.parentElement).direction)) === "rtl")
check("six cartes", (await page.locator("article[data-offer]").count()) === 6)
check("H2 / H3 : cartes en H3 sous un H2", (await page.locator("h2").count()) >= 1 && (await page.locator("article h3").count()) === 6)
const meta = (sel) => page.locator(sel).first().getAttribute("content")
check("meta robots noindex conservée", (await meta('meta[name="robots"]')).includes("noindex"))
check("canonique cohérente", (await page.locator('link[rel="canonical"]').getAttribute("href")).endsWith("/omra-offres-2027"))
check("Open Graph titre/description/image", Boolean(await meta('meta[property="og:title"]')) && Boolean(await meta('meta[property="og:description"]')) && (await meta('meta[property="og:image"]')).endsWith("/og-easy2book.jpg"))
check("titre SEO en arabe", /[؀-ۿ]/.test(await page.title()))

// liens
const href = (id) => page.locator(`article[data-offer="${id}"] a[data-cta="offer"]`).getAttribute("href")
const qs = "utm_source=facebook&utm_medium=paid&utm_campaign=hub_e2e&utm_content=carte&fbclid=FB_HUB"
check("mois complet → /p/omra-ramadan-complet avec UTM", (await href("mois-complet")) === `/p/omra-ramadan-complet?${qs}`)
check("25 jours → /omra-ramadan-25-jours avec UTM", (await href("25-jours")) === `/omra-ramadan-25-jours?${qs}`)
check("10 derniers jours → /omra-10-derniers-jours avec UTM", (await href("10-derniers-jours")) === `/omra-10-derniers-jours?${qs}`)
check("sur mesure → /omra-sur-mesure avec UTM", (await href("sur-mesure")) === `/omra-sur-mesure?${qs}`)
check("Chawwal normal → /p/omra-chawwal avec UTM, 15 mars et prix 4 800", (await href("chawwal-normal")) === `/p/omra-chawwal?${qs}` && /4\s?800/.test(await page.locator('article[data-offer="chawwal-normal"]').innerText()) && (await page.locator('article[data-offer="chawwal-normal"]').innerText()).includes("15 مارس"))
check("Chawwal VIP → /p/omra-chawwal-vip avec UTM, départ provisoire et prix 5 900", (await href("chawwal")) === `/p/omra-chawwal-vip?${qs}` && (await page.locator('article[data-offer="chawwal"]').innerText()).includes("مؤقت") && /5\s?900/.test(await page.locator('article[data-offer="chawwal"]').innerText()))
check("Sur mesure : aucun prix ni date inventés", !/\d{3}/.test(await page.locator('article[data-offer="sur-mesure"]').innerText()))
for (const r of ["/omra-ramadan-25-jours", "/omra-10-derniers-jours", "/omra-sur-mesure"]) {
  const resp = await ctx.request.get(`${BASE}${r}`)
  check(`route ${r} répond 200`, resp.status() === 200)
}
const wa = await page.locator('a[data-cta="whatsapp"]').getAttribute("href")
check("lien WhatsApp vers le numéro Easy2Book", wa.startsWith("https://wa.me/21698140514?text="))

// consentement : rien avant, événements après
check("aucun appel /api/track ni script tiers avant consentement", api.length === 0 && thirdParty.length === 0)
await page.getByRole("button", { name: "قبول" }).click()
await page.waitForTimeout(800)
await page.reload({ waitUntil: "networkidle" }) // la visite est comptée au chargement suivant, consentement acquis
await page.waitForTimeout(800)
await page.locator('article[data-offer="25-jours"] a[data-cta="offer"]').evaluate((a) => a.addEventListener("click", (e) => e.preventDefault(), { once: true }))
await page.locator('article[data-offer="25-jours"] a[data-cta="offer"]').click()
await page.waitForTimeout(500)
const ev = (pred) => api.find((b) => b.eventName === "ViewContent" && pred(b.customData || {}))
check("événement de visite de la page centrale (ViewContent, niche omra-offres-2027)", Boolean(ev((d) => d.content_category === "Omra Hub" && d.niche === "omra-offres-2027")))
check("clic carte : offre choisie enregistrée", Boolean(ev((d) => d.content_category === "Omra Hub Card" && d.content_ids === "25-jours" && d.niche === "omra-offres-2027")))
const [p2] = await Promise.all([ctx.waitForEvent("page"), page.click('a[data-cta="whatsapp"]')])
await p2.waitForURL(/wa\.me/)
check("WhatsApp : référence E2B ajoutée au message", new URL(p2.url()).searchParams.get("text").includes("Réf: E2B-"))
await p2.close()
await page.waitForTimeout(500)
const contact = api.find((b) => b.eventName === "Contact")
check("clic WhatsApp : événement Contact (niche = page centrale)", Boolean(contact) && contact.customData.niche === "omra-offres-2027" && contact.customData.channel === "whatsapp")
check("attribution (UTM, fbclid) transmise avec les événements", api.every((b) => !b.attribution || JSON.stringify(b.attribution).includes("hub_e2e")))
check("aucun appel /api/leads : un clic ne crée pas de prospect", leads.length === 0)

// mobiles : débordement horizontal, captures
for (const w of [360, 375, 390, 430]) {
  const p = await ctx.newPage()
  await p.setViewportSize({ width: w, height: 900 })
  await p.goto(URL_ADS, { waitUntil: "networkidle" })
  // les images sous la ligne de flottaison sont en chargement différé : on défile pour les charger
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) } window.scrollTo(0, 0) })
  await p.waitForTimeout(400)
  const broken = await p.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).length)
  check(`${w}px : toutes les images sont chargées (${broken} en échec)`, broken === 0)
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  check(`${w}px : pas de débordement horizontal (${over})`, over <= 0)
  if (CAP) {
    await p.screenshot({ path: `${CAP}/hub-${w}-haut.png` })
    await p.screenshot({ path: `${CAP}/hub-${w}-page.png`, fullPage: true })
  }
  await p.close()
}
check(`aucune erreur JavaScript (${jsErrors.length})`, jsErrors.length === 0)
if (jsErrors.length) console.log(jsErrors)
await browser.close()
process.exit(failed ? 1 : 0)
