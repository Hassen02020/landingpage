// Parcours navigateur du hub Omra 2027 : pages, prix, attribution, WhatsApp et responsive.
// Exécuté par CI via tests/e2e/run-public.sh ; aucune base réelle ni aucun message WhatsApp n'est utilisé.
import { createRequire } from "node:module"
const { chromium } = createRequire(import.meta.url)("playwright")

const BASE = process.argv[2] || "http://localhost:3456"
const results = []
const check = (label, ok) => {
  results.push([label, Boolean(ok)])
  console.log(`${ok ? "✓" : "✗"} ${label}`)
}

const browser = await chromium.launch()
const widths = [360, 375, 390, 430, 1440]

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width < 500 ? 844 : 1000 },
    locale: "ar-TN",
  })
  const page = await context.newPage()
  const errors = []
  const events = []
  page.on("pageerror", (error) => errors.push(error.message))
  await context.route(/^https:\/\/(connect\.facebook\.net|www\.facebook\.com|analytics\.tiktok\.com)\//, (route) => route.fulfill({ body: "" }))
  await context.route(/^https:\/\/wa\.me\//, (route) => route.fulfill({ body: "WhatsApp simulé" }))
  await page.route("**/api/track", async (route) => {
    try { events.push(JSON.parse(route.request().postData() || "{}")) } catch { /* ignore */ }
    await route.fulfill({ json: { ok: true } })
  })

  await page.goto(`${BASE}/omra-offres-2027?utm_source=facebook&utm_medium=paid_social&utm_campaign=omra_2027`, { waitUntil: "networkidle" })
  const suffix = `${width}px`
  check(`${suffix} : page chargée sans erreur JavaScript`, errors.length === 0)
  check(`${suffix} : un seul H1`, await page.locator("h1").count() === 1)
  check(`${suffix} : cinq cartes d'offres`, await page.locator("article").count() === 5)
  check(`${suffix} : page en RTL arabe`, await page.locator("main[dir=rtl][lang=ar]").count() === 1)
  check(`${suffix} : meta robots noindex, follow`, ((await page.locator('meta[name="robots"]').getAttribute("content")) || "").includes("noindex"))
  check(`${suffix} : canonique correcte`, (await page.locator('link[rel="canonical"]').getAttribute("href"))?.endsWith("/omra-offres-2027"))

  const body = await page.locator("body").innerText()
  check(`${suffix} : les cinq intitulés sont présents`, ["عمرة شهر كامل بمكة", "عمرة 25 يوم", "عمرة العشر الأواخر", "عمرة شوال", "عمرة حسب الطلب"].every((label) => body.includes(label)))
  check(`${suffix} : prix des offres tarifées présents`, ["6 700", "7 200", "8 000", "6 200", "6 500"].every((price) => body.replace(/\u202f/g, " ").includes(price)))
  check(`${suffix} : Shawwal reste « bientôt », sans lien`, await page.locator("article").filter({ hasText: "عمرة شوال" }).locator("a").count() === 0)
  check(`${suffix} : offre sur mesure liée à la page existante`, await page.locator('a[href="/omra-sur-mesure"]').count() === 1)

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  check(`${suffix} : aucun débordement horizontal`, !overflow)

  const accept = page.getByRole("button", { name: "قبول" })
  if (await accept.count()) await accept.first().click()
  await page.waitForTimeout(250)
  await page.locator('a[href="/omra-ramadan-25-jours"]').evaluate((anchor) => {
    anchor.addEventListener("click", (event) => event.preventDefault(), { once: true })
    anchor.click()
  })
  await page.waitForTimeout(250)
  check(`${suffix} : clic carte suivi en ViewContent`, events.some((event) => event.eventName === "ViewContent" && event.customData?.niche === "omra-ramadan-25-jours"))
  await context.close()
}

{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "ar-TN" })
  const page = await context.newPage()
  const events = []
  await context.route(/^https:\/\/(connect\.facebook\.net|www\.facebook\.com|analytics\.tiktok\.com)\//, (route) => route.fulfill({ body: "" }))
  await context.route(/^https:\/\/wa\.me\//, (route) => route.fulfill({ body: "WhatsApp simulé" }))
  await page.route("**/api/track", async (route) => {
    try { events.push(JSON.parse(route.request().postData() || "{}")) } catch { /* ignore */ }
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto(`${BASE}/omra-offres-2027`, { waitUntil: "networkidle" })
  const accept = page.getByRole("button", { name: "قبول" })
  if (await accept.count()) await accept.first().click()
  const [popup] = await Promise.all([
    context.waitForEvent("page"),
    page.getByRole("link", { name: "تحدث مع مستشار" }).click(),
  ])
  await popup.waitForURL(/wa\.me/)
  const message = new URL(popup.url()).searchParams.get("text") || ""
  check("WhatsApp : message prérempli avec référence E2B", /Réf: E2B-[A-Z0-9]{6}/.test(message))
  check("WhatsApp : événement Contact transmis après consentement", events.some((event) => event.eventName === "Contact" && event.customData?.channel === "whatsapp"))
  await context.close()
}

await browser.close()
const failed = results.filter(([, ok]) => !ok)
console.log(`\n${results.length - failed.length} réussis, ${failed.length} échoués`)
process.exit(failed.length ? 1 : 0)
