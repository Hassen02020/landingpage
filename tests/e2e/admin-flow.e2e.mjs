// Parcours fonctionnel de l'espace /admin : connexion, droits, menu, actions réelles (formulaires, actions
// serveur) contre un FAUX Supabase en mémoire. Rien n'est écrit dans la vraie base.
//   LANDING_SUPABASE_URL=http://127.0.0.1:54321 LANDING_SUPABASE_SERVICE_ROLE_KEY=test-service-role-key-0123456789 \
//   LANDING_SUPABASE_PUBLISHABLE_KEY=sb_publishable_test npm start -- -p 3458 &
//   node tests/e2e/admin-flow.e2e.mjs http://localhost:3458
import { createRequire } from "node:module"
import { readdirSync, readFileSync } from "node:fs"
import { createFakeSupabase, ADMIN, AGENT } from "./fake-supabase.mjs"
const { chromium } = createRequire(import.meta.url)("playwright")

const BASE = process.argv[2] || "http://localhost:3458"
const fake = createFakeSupabase({ tenant: process.env.FAKE_TENANT === "1" })
await fake.listen(54321)
const db = fake.db
let failed = 0
const check = (label, ok, extra = "") => {
  console.log(`${ok ? "✓" : "✗"} ${label}${ok || !extra ? "" : ` — ${extra}`}`)
  if (!ok) failed++
}
const LEAD = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64")

const browser = await chromium.launch()
const errors = []
async function session(creds, viewport = { width: 1366, height: 860 }) {
  const ctx = await browser.newContext({ viewport, locale: "fr-FR" })
  const page = await ctx.newPage()
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto(`${BASE}/admin/login`)
  await page.fill("input[name=email]", creds.email)
  await page.fill("input[name=password]", creds.password)
  await Promise.all([page.waitForURL((u) => !u.pathname.endsWith("/login"), { timeout: 15000 }), page.click("button[type=submit]")])
  return { ctx, page }
}
const settle = (page) => page.waitForLoadState("networkidle")

// ---------------------------------------------------------------- connexion
{
  const ctx = await browser.newContext()
  const page = await ctx.newPage()
  const anon = await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
  check("sans connexion : /admin renvoie vers la page de connexion", page.url().includes("/admin/login"), page.url())
  await page.fill("input[name=email]", ADMIN.email)
  await page.fill("input[name=password]", "mauvais-mot-de-passe")
  await page.click("button[type=submit]")
  await page.getByText("Identifiants invalides").waitFor({ timeout: 8000 }).catch(() => {})
  check("mauvais mot de passe : message d'erreur, pas d'accès", await page.getByText("Identifiants invalides").isVisible())
  void anon
  await ctx.close()
}

// ---------------------------------------------------------------- administrateur
const { ctx, page } = await session(ADMIN)
check("connexion administrateur réussie", page.url().startsWith(`${BASE}/admin`) && !page.url().includes("login"), page.url())
const side = page.locator("aside")
for (const item of ["Leads", "Pipeline", "Relances", "Nouveau lead", "Statistiques", "Calculateur", "Offres et catégories", "Codes promo", "Intégrations", "Protection", "Équipe", "Modèles WhatsApp", "Export CSV"]) {
  if (!(await side.getByRole("link", { name: item, exact: true }).isVisible())) check(`menu : « ${item} » visible`, false)
}
check("menu groupé : les 4 groupes sont présents", (await side.getByText(/^(Leads|Intelligence|Catalogue|Réglages)$/i).count()) >= 4)
check("menu : « Leads » est actif sur l'accueil", (await side.locator('a[aria-current="page"]').innerText()).trim() === "Leads")

await page.goto(`${BASE}/admin/pipeline`, { waitUntil: "networkidle" })
check("menu : « Pipeline » est actif sur /admin/pipeline", (await side.locator('a[aria-current="page"]').innerText()).trim() === "Pipeline")
await page.goto(`${BASE}/admin?followUp=due`, { waitUntil: "networkidle" })
check("menu : « Relances » est actif sur /admin?followUp=due", (await side.locator('a[aria-current="page"]').innerText()).trim() === "Relances")

// ---------------------------------------------------------------- accueil, filtres, action groupée
await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
for (const c of ["À traiter", "Reçus aujourd'hui", "Relances échues", "Mes dossiers ouverts", "Non assignés"]) {
  if (!(await page.getByText(c, { exact: true }).first().isVisible())) check(`accueil : carte « ${c} »`, false)
}
check("accueil : 10 leads listés", (await page.locator('input[name="ids"]').count()) === 10)
await page.goto(`${BASE}/admin?status=perdu`, { waitUntil: "networkidle" })
check("filtre statut « perdu » : 1 lead", (await page.locator('input[name="ids"]').count()) === 1)

await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
await page.locator(`input[name="ids"][value="${LEAD(1)}"]`).check()
await page.locator(`input[name="ids"][value="${LEAD(2)}"]`).check()
await page.selectOption('select[name="bulk"]', "status:contacte")
await Promise.all([page.waitForURL(/ok=/), page.getByRole("button", { name: "Appliquer" }).click()])
await settle(page)
check("action groupée : message « 2 lead(s) mis à jour »", await page.getByText("2 lead(s) mis à jour").isVisible())
check("action groupée : statuts changés en base", db.landing_leads.find((l) => l.id === LEAD(1)).status === "contacte" && db.landing_leads.find((l) => l.id === LEAD(2)).status === "contacte")
check("action groupée : historique écrit pour chaque lead", db.landing_lead_activities.filter((a) => a.type === "status_change").length >= 2)

await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
await page.locator(`input[name="ids"][value="${LEAD(9)}"]`).check()
await page.selectOption('select[name="bulk"]', `assign:${db.landing_staff[1].user_id}`)
await Promise.all([page.waitForURL(/ok=/), page.getByRole("button", { name: "Appliquer" }).click()])
check("action groupée : assignation à un agent", db.landing_leads.find((l) => l.id === LEAD(9)).assigned_to === db.landing_staff[1].user_id)

// ---------------------------------------------------------------- pipeline
await page.goto(`${BASE}/admin/pipeline`, { waitUntil: "networkidle" })
const columns = await page.locator("[data-testid=pipeline-board] section").evaluateAll((els) => els.map((e) => e.getAttribute("data-status")))
check("pipeline : 10 colonnes dans l'ordre du pipeline commercial", JSON.stringify(columns) === JSON.stringify(["nouveau", "a_contacter", "contacte", "a_qualifier", "qualifie", "devis", "negociation", "reserve", "gagne", "perdu"]), columns.join(","))
await page.locator(`a[href="/admin/leads/${LEAD(7)}"]`).locator("xpath=ancestor::div[contains(@class,'rounded-xl')][1]").getByRole("button", { name: "→ À contacter" }).click()
await page.waitForTimeout(1200)
check("pipeline : « → À contacter » déplace le lead d'une étape", db.landing_leads.find((l) => l.id === LEAD(7)).status === "a_contacter")

// ---------------------------------------------------------------- fiche lead
await page.goto(`${BASE}/admin/leads/${LEAD(1)}`, { waitUntil: "networkidle" })
check("fiche : modèles WhatsApp prêts affichés", (await page.getByRole("link", { name: /Premier contact/ }).count()) >= 1)
const wa = decodeURIComponent((await page.getByRole("link", { name: /Premier contact \(Omra\)/ }).getAttribute("href")) || "")
check("fiche : variables remplacées dans le message (prénom, réf, offre)", wa.includes("وصلنا طلبك (E2B-") && wa.includes("Ahmed") === false ? wa.includes("الفوج الثاني") : wa.includes("Ahmed"), wa.slice(0, 160))
check("fiche : doublon du même numéro signalé", await page.getByText("Même numéro").isVisible())
await page.getByPlaceholder("Ajouter une note").fill("Appel passé, rappeler demain")
await Promise.all([page.waitForURL(/ok=/), page.getByRole("button", { name: /Ajouter|Enregistrer/ }).last().click()])
check("fiche : note enregistrée dans l'historique", db.landing_lead_activities.some((a) => a.type === "note" && a.body.includes("rappeler demain")))
// qualification commerciale (région, e-mail, budget déclaré, voyageurs) — pendant le suivi, pas au premier contact
await page.selectOption('select[name="region"]', "Sousse")
await page.fill('input[name="email"]', "client@example.tn")
await page.fill('input[name="budget"]', "5000 TND / pers.")
await page.fill('input[name="adults"]', "2")
await page.getByRole("button", { name: "Enregistrer la qualification" }).click()
await page.getByText("Qualification enregistrée").waitFor({ timeout: 10000 }).catch(() => {})
const qualified = db.landing_leads.find((l) => l.id === LEAD(1))
check("qualification : région, e-mail, budget déclaré et voyageurs enregistrés", qualified.region === "Sousse" && qualified.email === "client@example.tn" && qualified.budget === "5000 TND / pers." && qualified.adults === 2)
check("qualification : tracée dans l'historique sans copier l'e-mail", db.landing_lead_activities.some((a) => a.type === "note" && a.body.startsWith("Qualification") && a.body.includes("Région : Sousse") && !a.body.includes("example.tn")))
await page.fill('input[name="email"]', "client@localhost") // accepté par le navigateur, refusé par nos règles (le serveur revérifie toujours)
await page.getByRole("button", { name: "Enregistrer la qualification" }).click()
await page.getByText("Adresse e-mail invalide").waitFor({ timeout: 10000 }).catch(() => {})
check("qualification : e-mail invalide refusé sans rien écraser", (await page.getByText("Adresse e-mail invalide").isVisible()) && db.landing_leads.find((l) => l.id === LEAD(1)).email === "client@example.tn")
await page.goto(`${BASE}/admin/leads/${LEAD(1)}`, { waitUntil: "networkidle" })
await page.selectOption('select[name="status"]', "reserve")
await page.fill('input[name="booking_value"]', "15600")
await page.locator("form").filter({ hasText: "Changer le statut" }).getByRole("button", { name: "Enregistrer" }).click()
await page.getByText(/Statut enregistré/).waitFor({ timeout: 10000 }).catch(() => {})
const booked = db.landing_leads.find((l) => l.id === LEAD(1))
check("fiche : réservation avec montant", booked.status === "reserve" && Number(booked.booking_value) === 15600 && Boolean(booked.booked_at))
// ---- L7b : confirmation de la réservation (Q2-A) ----
{
  const OFFER1 = "aaaaaaaa-0000-4000-8000-000000000001"
  db.landing_leads.find((l) => l.id === LEAD(1)).offer_id = OFFER1
  const today = new Date().toISOString().slice(0, 10)
  await page.goto(`${BASE}/admin/leads/${LEAD(1)}`, { waitUntil: "networkidle" })
  check("L7b : fiche réservée → bloc « Confirmation de la réservation », état « Non renseigné » par défaut", (await page.getByTestId("booking-state").innerText()) === "Non renseigné")
  await page.selectOption('select[name="supplier_confirmed"]', "oui")
  await page.fill('input[name="supplier_confirmed_on"]', today)
  await page.fill('input[name="supplier_proof_note"]', "e-mail du fournisseur du 24/11")
  check("L7b : compteur de caractères visible (140 max)", await page.getByText(/\d+\/140/).first().isVisible())
  await page.selectOption('select[name="payment_respected"]', "oui")
  await page.fill('input[name="payment_respected_on"]', today)
  await Promise.all([page.waitForURL(/ok=/), page.getByRole("button", { name: "Enregistrer la confirmation" }).click()])
  check("L7b : saisie enregistrée ; sans conditions de paiement définies → « Conditions de paiement non définies », jamais « Confirmée »", (await page.getByTestId("booking-state").innerText()) === "Conditions de paiement non définies" && db.landing_booking_confirmations.some((c) => c.lead_id === LEAD(1) && c.supplier_confirmed === "oui"))
  check("L7b : l'historique garde un libellé court, sans la mention saisie", db.landing_lead_activities.some((a) => a.lead_id === LEAD(1) && a.type === "booking_confirmation_changed" && a.body === "Fournisseur : oui · Paiement : oui") && !JSON.stringify(db.landing_lead_activities).includes("e-mail du fournisseur"))
  await page.fill('input[name="supplier_proof_note"]', "joindre a@b.tn")
  await Promise.all([page.waitForURL(/erreur=/), page.getByRole("button", { name: "Enregistrer la confirmation" }).click()])
  check("L7b : mention avec e-mail refusée côté serveur", await page.getByText(/Pas d'adresse e-mail/).isVisible() && db.landing_booking_confirmations.find((c) => c.lead_id === LEAD(1)).supplier_proof_note === "e-mail du fournisseur du 24/11")
  await page.goto(`${BASE}/admin/catalogue`, { waitUntil: "networkidle" })
  check("L7b : catalogue → offres sans conditions définies listées avec leurs dossiers réservés", /sans conditions définies/.test(await page.getByTestId("terms-missing").innerText()))
  await page.locator("#conditions-paiement details").first().locator("summary").click()
  const f = page.locator("#conditions-paiement details").first().locator("form")
  await f.locator('select[name="deposit_kind"]').selectOption("pourcentage")
  await f.locator('input[name="deposit_value"]').fill("30")
  await Promise.all([page.waitForURL(/ok=/), f.getByRole("button", { name: "Marquer les conditions comme définies" }).click()])
  check("L7b : conditions de paiement définies par l'administrateur", db.landing_offers.find((o) => o.id === OFFER1).payment_terms_defined === true && db.landing_offers.find((o) => o.id === OFFER1).deposit_kind === "pourcentage")
  await page.goto(`${BASE}/admin/leads/${LEAD(1)}`, { waitUntil: "networkidle" })
  check("L7b : confirmation + conditions définies + paiement respecté → « Confirmée »", (await page.getByTestId("booking-state").innerText()) === "Confirmée")
}
await page.goto(`${BASE}/admin/leads/${LEAD(6)}`, { waitUntil: "networkidle" })
await page.selectOption('select[name="status"]', "reserve")
await page.locator("form").filter({ hasText: "Changer le statut" }).getByRole("button", { name: "Enregistrer" }).click()
await page.getByText("Montant de la réservation obligatoire").waitFor({ timeout: 8000 }).catch(() => {})
check("fiche : « réservé » sans montant refusé", await page.getByText("Montant de la réservation obligatoire").isVisible())

await page.goto(`${BASE}/admin/leads/${LEAD(7)}`, { waitUntil: "networkidle" })
const status7 = db.landing_leads.find((l) => l.id === LEAD(7)).status
await Promise.all([page.waitForURL(/ok=/), page.getByRole("button", { name: /Signaler comme doublon potentiel de/ }).first().click()])
check("fiche : « signaler comme doublon potentiel » → un SIGNALEMENT est créé, le statut du dossier ne change PAS (plus de passage à « perdu »)", db.landing_leads.find((l) => l.id === LEAD(7)).status === status7 && db.landing_duplicate_reviews.some((r) => r.lead_id === LEAD(7) && r.status === "signale") && db.landing_lead_activities.some((a) => a.lead_id === LEAD(7) && a.type === "duplicate_flagged"))

// nouveau lead manuel
await page.goto(`${BASE}/admin/leads/new`, { waitUntil: "networkidle" })
await page.fill('input[name="name"]', "Test Manuel")
await page.fill('input[name="phone"]', "97 123 456")
await page.selectOption('select[name="source"]', "phone")
await Promise.all([page.waitForURL(/\/admin\/leads\/[0-9a-f-]{36}/), page.getByRole("button", { name: "Créer le lead" }).click()])
check("nouveau lead manuel créé (source téléphone)", db.landing_leads.some((l) => l.first_name === "Test" && l.source === "phone"))

// ---------------------------------------------------------------- WhatsApp : rattacher un message reçu à son clic d'origine
await page.goto(`${BASE}/admin/leads/new`, { waitUntil: "networkidle" })
await page.fill('input[name="name"]', "Test WhatsApp")
await page.fill('input[name="phone"]', "97 555 666")
await page.selectOption('select[name="source"]', "whatsapp")
await page.fill('input[name="wa_ref"]', "Bonjour, je veux des infos\n\nRéf: E2B-SEED22")
await Promise.all([page.waitForURL(/\/admin\/leads\/[0-9a-f-]{36}/), page.getByRole("button", { name: "Créer le lead" }).click()])
const waLead = db.landing_leads.find((l) => l.first_name === "Test" && l.visitor_ref === "E2B-SEED22")
check("WhatsApp : lead créé depuis un message reçu, rattaché au clic d'origine (canal, source, campagne)", Boolean(waLead) && waLead.channel === "meta" && waLead.utm_source === "instagram" && waLead.utm_campaign === "bio" && waLead.source === "whatsapp")
check("WhatsApp : message de confirmation « rattaché au clic WhatsApp d'origine »", await page.getByText("rattaché au clic WhatsApp d'origine").isVisible())
check("WhatsApp : aucun identifiant publicitaire ni personnel copié depuis le clic", !waLead?.fbclid && !waLead?.visitor_id && !waLead?.ip && waLead?.tracking_consent === false)
check("WhatsApp : lead assigné au conseiller qui l'a saisi", waLead?.assigned_to === db.landing_staff[0].user_id)
check("WhatsApp : historique « 💬 WhatsApp reçu » et rattachement tracés", (await page.locator("main").innerText()).includes("💬 WhatsApp reçu") && db.landing_lead_activities.some((a) => a.type === "created" && a.body.includes("rattaché au clic")))
const before = db.landing_leads.length
await page.goto(`${BASE}/admin/leads/new`, { waitUntil: "networkidle" })
await page.fill('input[name="name"]', "Autre Nom")
await page.fill('input[name="phone"]', "97 555 777")
await page.selectOption('select[name="source"]', "whatsapp")
await page.fill('input[name="wa_ref"]', "Réf: E2B-SEED22")
await Promise.all([page.waitForURL(/\/admin\/leads\/[0-9a-f-]{36}/), page.getByRole("button", { name: "Créer le lead" }).click()])
check("WhatsApp : même référence = message ajouté au lead existant, AUCUN doublon", db.landing_leads.length === before && (await page.getByText(/aucun doublon créé/).isVisible()))
await page.goto(`${BASE}/admin/leads/new`, { waitUntil: "networkidle" })
await page.fill('input[name="name"]', "Sans Clic")
await page.fill('input[name="phone"]', "97 555 888")
await page.selectOption('select[name="source"]', "whatsapp")
await page.fill('input[name="wa_ref"]', "Réf: E2B-AUCUN2")
await Promise.all([page.waitForURL(/\/admin\/leads\/[0-9a-f-]{36}/), page.getByRole("button", { name: "Créer le lead" }).click()])
check("WhatsApp : référence sans clic retrouvé → « origine inconnue » (rien d'inventé)", (await page.getByText(/origine inconnue/).first().isVisible()) && !db.landing_leads.find((l) => l.visitor_ref === "E2B-AUCUN2").channel)
await page.fill('input[name="wa_ref"]', "").catch(() => {})
await page.goto(`${BASE}/admin/leads/new`, { waitUntil: "networkidle" })
await page.fill('input[name="name"]', "Mauvaise Ref")
await page.fill('input[name="phone"]', "97 555 999")
await page.fill('input[name="wa_ref"]', "texte sans aucune reference")
await page.getByRole("button", { name: "Créer le lead" }).click()
await page.getByText(/Référence WhatsApp introuvable/).waitFor({ timeout: 8000 }).catch(() => {})
check("WhatsApp : texte sans référence valide refusé avec un message clair", await page.getByText(/Référence WhatsApp introuvable/).isVisible())

// échanges saisis sur la fiche
await page.goto(`${BASE}/admin/leads/${waLead.id}`, { waitUntil: "networkidle" })
const inForm = page.locator("form").filter({ has: page.getByRole("button", { name: "💬 Message reçu" }) })
const actsBefore = db.landing_lead_activities.length
// L2 : sans thème, le navigateur bloque l'envoi (champ obligatoire) et rien n'est écrit
await inForm.locator('input[name="note"]').fill("note sans thème")
await inForm.getByRole("button", { name: "💬 Message reçu" }).click()
await page.waitForTimeout(500)
check("L2 : message reçu sans thème refusé (rien n'est écrit)", db.landing_lead_activities.length === actsBefore)
await inForm.locator('select[name="theme"]').selectOption("prix")
await inForm.locator('input[name="note"]').fill("4 personnes")
await Promise.all([page.waitForURL(/ok=/), inForm.getByRole("button", { name: "💬 Message reçu" }).click()])
check("WhatsApp : « message reçu » saisi sur la fiche : thème + note courte tracés", db.landing_lead_activities.some((a) => a.lead_id === waLead.id && a.type === "wa_in" && a.body === "[Prix demandé] 4 personnes"))
await page.goto(`${BASE}/admin/leads/${waLead.id}`, { waitUntil: "networkidle" })
const outForm = page.locator("form").filter({ has: page.getByRole("button", { name: "💬 Message envoyé" }) })
await outForm.locator('select[name="theme"]').selectOption("devis")
await Promise.all([page.waitForURL(/ok=/), outForm.getByRole("button", { name: "💬 Message envoyé" }).click()])
check("WhatsApp : « message envoyé » saisi sur la fiche et tracé avec son thème", db.landing_lead_activities.some((a) => a.lead_id === waLead.id && a.type === "wa_out" && a.body === "[Devis demandé]"))
// L2 : note refusée côté serveur (téléphone), même si le navigateur l'autorise
await page.goto(`${BASE}/admin/leads/${waLead.id}`, { waitUntil: "networkidle" })
const inForm2 = page.locator("form").filter({ has: page.getByRole("button", { name: "💬 Message reçu" }) })
await inForm2.locator('select[name="theme"]').selectOption("dates")
await inForm2.locator('input[name="note"]').fill("rappeler le 98 140 514")
await Promise.all([page.waitForURL(/erreur=/), inForm2.getByRole("button", { name: "💬 Message reçu" }).click()])
check("L2 : note contenant un numéro refusée avec un message clair, rien d'écrit", (await page.getByText(/aucun numéro de téléphone/).first().isVisible()) && !db.landing_lead_activities.some((a) => (a.body ?? "").includes("98 140 514")))
// L2 : appel téléphonique
await page.goto(`${BASE}/admin/leads/${waLead.id}`, { waitUntil: "networkidle" })
const callForm = page.locator("form").filter({ has: page.getByRole("button", { name: "📞 Appel enregistré" }) })
await callForm.locator('select[name="theme"]').selectOption("rappel")
await Promise.all([page.waitForURL(/ok=/), callForm.getByRole("button", { name: "📞 Appel enregistré" }).click()])
check("L2 : appel enregistré avec son thème", db.landing_lead_activities.some((a) => a.lead_id === waLead.id && a.type === "note" && a.body === "[Appel · Rappel demandé]"))
check("L2 : aucun message collé n'a été conservé (création manuelle)", !JSON.stringify(db.landing_lead_activities).includes("Bonjour, je veux des infos") && db.landing_leads.every((l) => !(l.first_name === "Test" && l.message)))
check("L2 : bouton WhatsApp de la fiche en vert accessible (plus de vert clair)", (await page.locator('a:has-text("💬 WhatsApp")').first().getAttribute("class"))?.includes("bg-e2b-wa") === true)

// onglet statistiques WhatsApp : chaque étape garde sa nature
await page.goto(`${BASE}/admin/stats?view=whatsapp`, { waitUntil: "networkidle" })
const waStats = await page.locator("main").innerText()
check("stats WhatsApp : clics observés, messages saisis, rattachement calculé, avertissement « non observable »", ["Clics WhatsApp", "Observé", "Saisi par l'équipe", "Calculé", "Conversations suivies", "Non observable sans l'API officielle"].every((t) => waStats.includes(t)))

// ---------------------------------------------------------------- scénario commercial complet (Bloc 5)
// prospect → conseiller → qualification → devis → négociation → réservation → gagné
{
  const id = LEAD(9) // « Slim » : prospect du formulaire, statut nouveau
  const row = () => db.landing_leads.find((l) => l.id === id)
  const goBoard = async () => page.goto(`${BASE}/admin/pipeline`, { waitUntil: "networkidle" })
  const card = () => page.locator(`a[href="/admin/leads/${id}"]`).locator("xpath=ancestor::div[contains(@class,'rounded-xl')][1]")
  const step = async (label, expected) => {
    await goBoard()
    await card().getByRole("button", { name: label }).click()
    await page.waitForTimeout(1100)
    check(`pipeline : « ${label} » → statut ${expected}`, row().status === expected, row().status)
  }
  // 1. affecter au conseiller et qualifier pendant l'échange
  await page.goto(`${BASE}/admin/leads/${id}`, { waitUntil: "networkidle" })
  await page.selectOption('select[name="assigned_to"]', db.landing_staff[1].user_id)
  await Promise.all([page.waitForURL(/ok=/), page.getByRole("button", { name: "Assigner" }).click()])
  check("scénario : lead affecté au conseiller", row().assigned_to === db.landing_staff[1].user_id)
  await page.selectOption('select[name="region"]', "Nabeul")
  await page.fill('input[name="budget"]', "4000 TND / pers.")
  await page.getByRole("button", { name: "Enregistrer la qualification" }).click()
  await page.getByText("Qualification enregistrée").waitFor({ timeout: 10000 }).catch(() => {})
  check("scénario : qualification (région, budget déclaré) enregistrée", row().region === "Nabeul" && row().budget === "4000 TND / pers.")
  // 2. avancer dans le pipeline, étape par étape
  await step("→ À contacter", "a_contacter")
  await step("→ Contacté", "contacte")
  await step("→ À qualifier", "a_qualifier")
  await step("→ Qualifié", "qualifie")
  await step("→ Devis / proposition", "devis")
  await step("→ En négociation", "negociation")
  // 3. la réservation exige un montant : le bouton mène à la fiche
  await goBoard()
  await card().getByRole("link", { name: /Réservé \(montant\)/ }).click()
  await page.waitForURL(new RegExp(`/admin/leads/${id}`))
  await page.selectOption('select[name="status"]', "reserve")
  await page.locator("form").filter({ hasText: "Changer le statut" }).getByRole("button", { name: "Enregistrer" }).click()
  await page.getByText("Montant de la réservation obligatoire").waitFor({ timeout: 8000 }).catch(() => {})
  check("scénario : « réservé » sans montant refusé", (await page.getByText("Montant de la réservation obligatoire").isVisible()) && row().status === "negociation")
  await page.selectOption('select[name="status"]', "reserve")
  await page.fill('input[name="booking_value"]', "9000")
  await page.locator("form").filter({ hasText: "Changer le statut" }).getByRole("button", { name: "Enregistrer" }).click()
  await page.getByText(/Statut enregistré/).waitFor({ timeout: 10000 }).catch(() => {})
  const bookedAt = row().booked_at
  check("scénario : réservation effectuée avec montant et date de réservation", row().status === "reserve" && Number(row().booking_value) === 9000 && Boolean(bookedAt))
  // 4. gagné : aucun nouveau montant, la date de réservation ne bouge pas
  await page.selectOption('select[name="status"]', "gagne")
  await page.locator("form").filter({ hasText: "Changer le statut" }).getByRole("button", { name: "Enregistrer" }).click()
  await page.waitForTimeout(1200)
  check("scénario : gagné — même montant, même date de réservation (vente comptée une seule fois)", row().status === "gagne" && Number(row().booking_value) === 9000 && row().booked_at === bookedAt)
  const trail = db.landing_lead_activities.filter((a) => a.lead_id === id && a.type === "status_change").map((a) => `${a.from_status}>${a.to_status}`)
  check("scénario : l'historique trace chaque étape avant / après", JSON.stringify(trail) === JSON.stringify(["nouveau>a_contacter", "a_contacter>contacte", "contacte>a_qualifier", "a_qualifier>qualifie", "qualifie>devis", "devis>negociation", "negociation>reserve", "reserve>gagne"]), trail.join(" | "))
  await page.goto(`${BASE}/admin/leads/${id}`, { waitUntil: "networkidle" })
  check("scénario : la fiche affiche le badge « Gagné »", (await page.locator("main").innerText()).includes("Gagné"))
  // 5. « Perdu » depuis une étape ouverte, puis réouverture
  await page.locator(`input[type=hidden][name=id]`).first().waitFor({ state: "attached" })
  await goBoard()
  const other = LEAD(8) // « Rim » : contacté
  await page.locator(`a[href="/admin/leads/${other}"]`).locator("xpath=ancestor::div[contains(@class,'rounded-xl')][1]").getByRole("button", { name: "Perdu" }).click()
  await page.waitForTimeout(1100)
  check("pipeline : « Perdu » sans motif est refusé (statut inchangé, renvoi vers la fiche avec un message)", db.landing_leads.find((l) => l.id === other).status === "contacte" && /motif de perte/i.test(await page.locator("main").innerText()))
  await page.selectOption('select[name="status"]', "perdu")
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click()
  await page.waitForTimeout(1100)
  check("fiche : « perdu » sans motif est refusé", db.landing_leads.find((l) => l.id === other).status === "contacte")
  await page.selectOption('select[name="status"]', "perdu")
  await page.selectOption('select[name="lost_reason"]', "prix")
  await page.getByRole("button", { name: "Enregistrer", exact: true }).click()
  await page.waitForTimeout(1100)
  check("fiche : « perdu » avec motif enregistré (prix)", db.landing_leads.find((l) => l.id === other).status === "perdu" && db.landing_leads.find((l) => l.id === other).lost_reason === "prix")
  await goBoard()
  await page.locator(`a[href="/admin/leads/${other}"]`).locator("xpath=ancestor::div[contains(@class,'rounded-xl')][1]").getByRole("button", { name: "→ Rouvrir" }).click()
  await page.waitForTimeout(1100)
  check("pipeline : un lead perdu peut être rouvert (→ contacté)", db.landing_leads.find((l) => l.id === other).status === "contacte")
  // 6. liste : filtre « vendus » (réservé + gagné) et actions groupées sur les nouvelles étapes
  await page.goto(`${BASE}/admin?status=reserve,gagne`, { waitUntil: "networkidle" })
  const sold = await page.locator('input[name="ids"]').count()
  check("liste : le filtre « réservé + gagné » affiche les ventes", sold >= 2 && sold === db.landing_leads.filter((l) => l.status === "reserve" || l.status === "gagne").length, String(sold))
  await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
  const bulkOptions = await page.locator('select[name="bulk"] option').allInnerTexts()
  check("actions groupées : toutes les étapes sauf les ventes (montant requis)", ["À contacter", "À qualifier", "Devis / proposition", "En négociation", "Perdu"].every((t) => bulkOptions.includes(t)) && !bulkOptions.includes("Gagné") && !bulkOptions.includes("Réservé"))
  // 7. statistiques : la vente n'apparaît qu'une fois (vendus = réservé + gagné)
  await page.goto(`${BASE}/admin/stats`, { waitUntil: "networkidle" })
  const sellers = db.landing_leads.filter((l) => l.status === "reserve" || l.status === "gagne")
  const revenue = sellers.reduce((a, l) => a + (Number(l.booking_value) || 0), 0)
  const statsText = (await page.locator("main").innerText()).replace(/\u202f|\u00a0/g, " ")
  check("statistiques : « Vendus » = réservé + gagné, chiffre d'affaires sans double comptage", statsText.includes("Vendus") && statsText.includes(`CA : ${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(revenue).replace(/\u202f|\u00a0/g, " ")} TND`), `CA attendu ${revenue}`)
}

// ---------------------------------------------------------------- L1 : « non calculable » et échec de chargement ≠ état vide
{
  // période sans aucun lead : dénominateur 0 → « Non calculable », jamais « 0 % »
  await page.goto(`${BASE}/admin/stats?from=2000-01-01&to=2000-01-02`, { waitUntil: "networkidle" })
  const emptyStats = await page.locator("main").innerText()
  check("L1 : période sans lead → « Non calculable » (jamais 0 %)", emptyStats.includes("Non calculable") && !/Taux de réservation\s*0 %/.test(emptyStats))
  // base indisponible : message d'erreur, pas « Aucun client »
  fake.setFailCustomers(true)
  const respClients = await page.goto(`${BASE}/admin/clients`, { waitUntil: "networkidle" }).catch(() => null)
  const downClients = await page.locator("body").innerText().catch(() => "")
  const downSegments = await (async () => { await page.goto(`${BASE}/admin/segments`, { waitUntil: "networkidle" }).catch(() => null); return page.locator("body").innerText().catch(() => "") })()
  fake.setFailCustomers(false)
  check("L1 : échec de chargement des clients → « Impossible de charger les clients. Réessayez. » (pas « Aucun client »)", downClients.includes("Impossible de charger les clients. Réessayez.") && !downClients.includes("Aucun client."), `${respClients?.status()} ${downClients.replace(/\s+/g, " ").slice(0, 400)}`)
  check("L1 : échec de chargement des segments → message d'erreur (pas une liste vide)", downSegments.includes("Impossible de charger les segments. Réessayez."), downSegments.slice(0, 120))
  await page.goto(`${BASE}/admin/clients`, { waitUntil: "networkidle" })
  check("L1 : après rétablissement, la liste des clients revient", (await page.locator("tr[data-phone]").count()) > 0)
}

// ---------------------------------------------------------------- Customer 360 (Bloc 6)
{
  // Ahmed (lead 1) et Walid (lead 7) partagent le même numéro : un seul client, deux demandes
  await page.goto(`${BASE}/admin/clients`, { waitUntil: "networkidle" })
  const rows = await page.locator("tr[data-phone]").evaluateAll((els) => els.map((e) => e.getAttribute("data-phone")))
  const shared = "21698140514"
  check("clients : un numéro partagé n'apparaît qu'une fois", rows.filter((r) => r === shared).length === 1, rows.join(","))
  check("clients : un client par numéro distinct", rows.length === new Set(db.landing_leads.filter((l) => l.phone).map((l) => l.phone)).size, String(rows.length))
  await page.fill('input[name="q"]', "98140514")
  await page.getByRole("button", { name: "Chercher" }).click()
  await page.waitForURL(/q=98140514/)
  check("clients : recherche par téléphone", (await page.locator("tr[data-phone]").count()) === 1)
  await page.locator(`tr[data-phone="${shared}"] a`).first().click()
  await page.waitForURL(new RegExp(`/admin/clients/${shared}`))
  const text = await page.locator("main").innerText()
  const mine = db.landing_leads.filter((l) => l.phone === shared)
  check("fiche client : toutes les demandes du numéro sont listées", mine.length >= 2 && mine.every((l) => text.includes(l.ref)))
  const acts = db.landing_lead_activities.filter((a) => mine.some((l) => l.id === a.lead_id))
  check("fiche client : la chronologie commune contient chaque activité", (await page.locator('[data-testid="client-timeline"] li').count()) === Math.max(1, acts.length), `${acts.length}`)
  check("fiche client : bloc consentements affiché", text.includes("Consentements"))
  await page.getByRole("link", { name: mine[0].ref }).click()
  await page.waitForURL(/\/admin\/leads\//)
  check("fiche client → fiche lead", /\/admin\/leads\//.test(page.url()))
  await page.getByRole("link", { name: /Voir le client/ }).click()
  await page.waitForURL(new RegExp(`/admin/clients/${shared}`))
  check("fiche lead → fiche client (360°)", page.url().includes(`/admin/clients/${shared}`))
  check("fiche client inconnue → 404", (await page.goto(`${BASE}/admin/clients/21600000001`)).status() === 404)
  check("clé invalide → 404 (aucune injection)", (await page.goto(`${BASE}/admin/clients/1;drop`)).status() === 404)
  // la vente du scénario Bloc 5 (Slim) apparaît côté client avec son chiffre d'affaires
  await page.goto(`${BASE}/admin/clients/21677889900`, { waitUntil: "networkidle" })
  const stats = await page.locator('[data-testid="client-stats"]').innerText()
  check("fiche client : ventes et CA du client (réservé → gagné compté une fois)", /Ventes[^\n]*\n?/.test(stats) && stats.replace(/\s/g, " ").includes("9") , stats.replace(/\n/g, " | "))
}

// ---------------------------------------------------------------- Segments (Bloc 7) : aucun envoi
{
  const sendsBefore = db.landing_lead_activities.length
  await page.goto(`${BASE}/admin/segments`, { waitUntil: "networkidle" })
  const cards = await page.locator("[data-segment]").count()
  check("segments : 8 segments affichés (dont VIP)", cards === 8, String(cards))
  const txt = await page.locator("main").innerText()
  check("segments : mention explicite « rien n'est envoyé »", txt.includes("Rien n'est envoyé") || txt.includes("n'est envoyé"))
  // « À traiter » : au moins le lead Fatma (nouveau) ; tous les membres affichés ont un statut nouveau / à contacter
  await page.locator('[data-segment="a-traiter"]').click()
  await page.waitForURL(/s=a-traiter/)
  const statuses = await page.locator('[data-testid="segment-members"] tr[data-phone] td:nth-child(2)').allInnerTexts()
  check("segments : « À traiter » ne contient que nouveau / à contacter", statuses.length >= 1 && statuses.every((t) => t === "Nouveau" || t === "À contacter"), statuses.join(","))
  // marketing : aucun client sans consentement marketing dans la liste contactable
  for (const slug of ["perdus-recuperables", "omra-sans-reservation", "clients-reserves"]) {
    await page.goto(`${BASE}/admin/segments?s=${slug}`, { waitUntil: "networkidle" })
    const phones = await page.locator('[data-testid="segment-members"] tr[data-phone]').evaluateAll((els) => els.map((e) => e.getAttribute("data-phone")))
    const bad = phones.filter((ph) => db.landing_leads.some((l) => l.phone === ph && (!l.marketing_consent || l.marketing_withdrawn_at)))
    check(`segments : « ${slug} » exclut tout client sans consentement marketing`, bad.length === 0, bad.join(","))
  }
  check("segments : la consultation n'écrit rien (aucune activité créée)", db.landing_lead_activities.length === sendsBefore)
  // D1 / D2 : garde-fou de sensibilité et fiche de segment
  await page.goto(`${BASE}/admin/segments`, { waitUntil: "networkidle" })
  check("segments : « Omra sans réservation » porte la mention « Usage interne uniquement »", (await page.locator('[data-segment="omra-sans-reservation"] [data-testid="internal-only"]').count()) === 1)
  check("segments : seul ce segment sensible porte la mention", (await page.locator('[data-testid="internal-only"]').count()) === 1)
  await page.goto(`${BASE}/admin/segments?s=omra-sans-reservation`, { waitUntil: "networkidle" })
  check("segments : fiche Omra — audience publicitaire « interdite »", (await page.locator('[data-testid="ad-verdict"]').innerText()).includes("interdite"))
  await page.goto(`${BASE}/admin/segments?s=clients-reserves`, { waitUntil: "networkidle" })
  const verdict = await page.locator('[data-testid="ad-verdict"]').innerText()
  check("segments : fiche d'un segment marketing — « à examiner » sous validation humaine, jamais une activation", verdict.includes("à examiner") && verdict.includes("validation humaine") && verdict.includes("Rien n'est activé"), verdict)
  check("segments : la fiche indique effectif, provenance et fiabilité", (await page.locator('[data-testid="segment-profile"]').innerText()).includes("Provenance") && (await page.locator('[data-testid="reliability"]').count()) === 1)
  // hors menu latéral et barre haute (le lien global « Export CSV » du menu existe sur toutes les pages et ne concerne pas les segments)
  const exportControls = await page.evaluate(() => Array.from(document.querySelectorAll("a, button")).filter((el) => !el.closest("aside, header, nav") && /export|exporter|envoyer|audience/i.test(`${el.textContent ?? ""} ${el.getAttribute("href") ?? ""}`)).length)
  check("segments : aucun bouton d'export, d'envoi ni d'audience dans le contenu de la page des segments", exportControls === 0, String(exportControls))
}

// ---------------------------------------------------------------- Analytics : entonnoir (Bloc 9)
{
  const writesBefore = db.landing_lead_activities.length + db.landing_leads.length
  const from = new Date(Date.now() - 40 * 86400000).toISOString().slice(0, 10)
  const to = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  await page.goto(`${BASE}/admin/stats?view=entonnoir&from=${from}&to=${to}`, { waitUntil: "networkidle" })
  const steps = await page.locator("[data-step]").evaluateAll((els) => els.map((e) => [e.getAttribute("data-step"), Number(e.querySelector("[data-count]").textContent)]))
  const c = Object.fromEntries(steps)
  check("entonnoir : 6 étapes dans l'ordre", steps.map((x) => x[0]).join() === "recus,contactes,qualifies,propositions,reserves,gagnes", steps.map((x) => x[0]).join())
  const inPeriod = db.landing_leads.filter((l) => Date.parse(l.created_at) >= Date.parse(from) && Date.parse(l.created_at) <= Date.parse(to))
  check("entonnoir : « reçus » = leads de la période", c.recus === inPeriod.length, `${c.recus} vs ${inPeriod.length}`)
  check("entonnoir : monotone décroissant", steps.every((x, i) => i === 0 || x[1] <= steps[i - 1][1]), JSON.stringify(steps))
  const sold = inPeriod.filter((l) => l.status === "reserve" || l.status === "gagne").length
  check("entonnoir : « réservés » ≥ ventes actuelles (réservé + gagné, une fois chacune)", c.reserves >= sold && c.gagnes >= 1, `${c.reserves}/${sold}/${c.gagnes}`)
  const resp = await page.locator('[data-testid="response"]').innerText()
  check("entonnoir : délais de premier traitement affichés", /Délai médian/.test(resp) && /Jamais traités/.test(resp))
  const dayRows = await page.locator('[data-testid="daily"] tr[data-day]').count()
  check("entonnoir : une ligne par jour de la période", dayRows >= 40, String(dayRows))
  check("entonnoir : la consultation n'écrit rien (ni lead ni activité)", db.landing_lead_activities.length + db.landing_leads.length === writesBefore)
}

// ---------------------------------------------------------------- Fidélité (Bloc 8) : seuil de test 10 000 TND
{
  const KARIM = "21699001122" // vendu 15 600 → VIP
  const HELA = "21633221100" // vendu 7 800 → Fidèle
  const SAMI = "21655443322" // aucune vente → aucun niveau
  const writesBefore = db.landing_lead_activities.length + db.landing_leads.length
  await page.goto(`${BASE}/admin/clients`, { waitUntil: "networkidle" })
  const tier = async (phone) => (await page.locator(`tr[data-phone="${phone}"] td[data-tier]`).first().getAttribute("data-tier"))
  check("fidélité : 15 600 TND cumulés → VIP", (await tier(KARIM)) === "vip", String(await tier(KARIM)))
  check("fidélité : 7 800 TND cumulés → Fidèle (sous le seuil)", (await tier(HELA)) === "fidele", String(await tier(HELA)))
  check("fidélité : aucune vente → aucun niveau", (await tier(SAMI)) === "", String(await tier(SAMI)))
  await page.goto(`${BASE}/admin/clients/${KARIM}`, { waitUntil: "networkidle" })
  check("fiche client : badge VIP", (await page.locator('[data-testid="tier"]').innerText()).trim() === "VIP")
  const loyalty = await page.locator('[data-testid="loyalty"]').innerText()
  check("fiche client : fidélité explique le calcul (CA cumulé, seuil, aucun avantage automatique)", /15\s?600/.test(loyalty.replace(/[\u202f\u00a0]/g, " ")) && /Seuil VIP/.test(loyalty) && /Aucun avantage automatique/.test(loyalty), loyalty.replace(/\n/g, " | "))
  // segment VIP : le client VIP est compté ; sans consentement marketing il est exclu de la liste contactable
  await page.goto(`${BASE}/admin/segments`, { waitUntil: "networkidle" })
  const vipCard = await page.locator('[data-segment="vip"]').innerText()
  const karimConsent = db.landing_leads.some((l) => l.phone === KARIM && l.marketing_consent && !l.marketing_withdrawn_at)
  check("segment VIP : un client VIP sans consentement marketing est exclu, avec ou sans consentement il est compté", karimConsent ? /^\s*VIP|Clients VIP/.test(vipCard) : /exclu/.test(vipCard), vipCard.replace(/\n/g, " | "))
  check("fidélité : consultation en lecture seule", db.landing_lead_activities.length + db.landing_leads.length === writesBefore)
}

// ---------------------------------------------------------------- statistiques
for (const [label, path, text] of [["marketing", "/admin/stats", "Leads reçus"], ["équipe", "/admin/stats?view=equipe", "Taux de conclusion"], ["offres", "/admin/stats?view=offres", "Offre"], ["calculateur", "/admin/calculateur", "Profit net"], ["rentabilité : saisie", "/admin/rentabilite", "Dépenses publicitaires"], ["rentabilité : analyse", "/admin/rentabilite/analyse", "Quelles campagnes rapportent"]]) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" })
  check(`${label} : page affichée`, await page.getByText(text).first().isVisible())
}
await page.goto(`${BASE}/admin/calculateur`, { waitUntil: "networkidle" })
await page.getByLabel("Prix de vente par personne").fill("5500")
await page.getByLabel("Coût du forfait par personne").fill("4800")
check("calculateur : le profit se recalcule à la saisie", /TND/.test(await page.getByText("Profit net").locator("xpath=..").innerText()))

// ---------------------------------------------------------------- catalogue
await page.goto(`${BASE}/admin/catalogue/offres/new`, { waitUntil: "networkidle" })
await page.fill('input[name="name"]', "Turquie 8 jours")
await page.fill('input[name="price"]', "2450")
await page.fill('input[name="cost"]', "1900")
await page.fill('input[name="seats_total"]', "30")
await page.fill('input[name="seats_sold"]', "40")
await page.getByRole("button", { name: "Enregistrer" }).click()
await page.getByText("Plus de places vendues que de places totales").waitFor({ timeout: 8000 }).catch(() => {})
check("catalogue : places vendues > totales refusé", await page.getByText("Plus de places vendues que de places totales").isVisible())
await page.fill('input[name="seats_sold"]', "4")
await page.locator('input[type="file"][name="image_file"]').setInputFiles({ name: "tr.png", mimeType: "image/png", buffer: png })
await page.getByRole("button", { name: "Enregistrer" }).click()
await page.waitForURL(/\/admin\/catalogue\/offres\/[0-9a-f-]{36}\?ok=1/, { timeout: 15000 }).catch(async () => {
  console.log("  … pas de redirection ; message affiché :", (await page.locator("form").first().innerText()).replace(/\s+/g, " ").slice(0, 300))
})
const offer = db.landing_offers.find((o) => o.name === "Turquie 8 jours")
check("catalogue : offre créée (copie masquée par défaut)", Boolean(offer) && offer.visible === false && Number(offer.price) === 2450 && Number(offer.cost) === 1900)
check("catalogue : image envoyée au stockage et lien enregistré", fake.calls.some((c) => c.startsWith("POST /storage/v1/object/landing-media/offers/")) && /\/storage\/v1\/object\/public\/landing-media\/offers\/.+\.png$/.test(offer?.image_url || ""))
await page.getByLabel("Affichée sur le site").check()
await page.fill('input[name="seats_sold"]', "28")
await page.getByRole("button", { name: "Enregistrer" }).click()
await page.getByText("Offre enregistrée").waitFor({ timeout: 8000 }).catch(() => {})
check("catalogue : modification enregistrée (affichée, 28 places vendues)", db.landing_offers.find((o) => o.id === offer.id).visible === true && db.landing_offers.find((o) => o.id === offer.id).seats_sold === 28)
await page.goto(`${BASE}/admin/catalogue`, { waitUntil: "networkidle" })
await page.getByRole("row", { name: /Turquie 8 jours/ }).getByRole("button", { name: "Dupliquer" }).click()
await page.waitForURL(/ok=copie/, { timeout: 10000 }).catch(() => {})
check("catalogue : dupliquer crée une copie masquée sans SKU ni places vendues", db.landing_offers.some((o) => o.name === "Turquie 8 jours (copie)" && o.visible === false && o.seats_sold === 0))
await page.goto(`${BASE}/admin/catalogue`, { waitUntil: "networkidle" })
await page.getByRole("row", { name: /Turquie 8 jours \(copie\)/ }).getByRole("button", { name: "Archiver" }).click()
await page.waitForTimeout(1200)
check("catalogue : archiver une offre", Boolean(db.landing_offers.find((o) => o.name === "Turquie 8 jours (copie)")?.archived_at))
await page.goto(`${BASE}/admin/catalogue/categories/new`, { waitUntil: "networkidle" })
await page.fill('input[name="name"]', "Égypte croisière 2027")
await Promise.all([page.waitForURL(/categories\/[0-9a-f-]{36}\?ok=1/, { timeout: 15000 }), page.getByRole("button", { name: "Enregistrer" }).click()])
check("catalogue : catégorie créée avec adresse automatique", db.landing_categories.some((c) => c.slug === "egypte-croisiere-2027"))

// ---------------------------------------------------------------- codes promo
await page.goto(`${BASE}/admin/promos`, { waitUntil: "networkidle" })
check("promos : liste avec statuts (actif, expiré)", (await page.getByText("Actif", { exact: true }).count()) >= 1 && (await page.getByText("Expiré", { exact: true }).count()) >= 1)
await page.fill('input[name="code"]', "ete 2027")
await page.fill('input[name="title"]', "Offre été")
await page.fill('input[name="discountValue"]', "150")
await page.selectOption('select[name="discountType"]', "percent")
await page.getByRole("button", { name: "Créer le code" }).click()
await page.getByText("Entre 1 et 100 %").waitFor({ timeout: 8000 }).catch(() => {})
check("promos : pourcentage > 100 refusé", await page.getByText("Entre 1 et 100 %").isVisible())
await page.fill('input[name="discountValue"]', "15")
await page.getByRole("button", { name: "Créer le code" }).click()
await page.getByText("Code promo créé").waitFor({ timeout: 8000 }).catch(() => {})
check("promos : code créé et normalisé en majuscules", db.landing_promo_codes.some((c) => c.code === "ETE2027" && Number(c.discount_value) === 15))
await page.goto(`${BASE}/admin/promos`, { waitUntil: "networkidle" })
await page.getByRole("row", { name: /ETE2027/ }).getByRole("button", { name: "Désactiver" }).click()
await page.waitForTimeout(1000)
check("promos : désactiver un code", db.landing_promo_codes.find((c) => c.code === "ETE2027").active === false)

// ---------------------------------------------------------------- protection
await page.goto(`${BASE}/admin/protection`, { waitUntil: "networkidle" })
await page.locator('input[name="value"]').first().fill("98 111 222")
await page.getByRole("button", { name: "Bloquer le numéro" }).click()
await page.getByText("Numéro bloqué").waitFor({ timeout: 8000 }).catch(() => {})
check("protection : numéro bloqué (normalisé en 216…)", db.landing_blocklist.some((b) => b.kind === "phone" && b.value === "21698111222" && b.active))
await page.locator('input[name="value"]').nth(1).fill("999.1.1.1")
await page.getByRole("button", { name: "Bloquer l'IP" }).click()
await page.getByText("Adresse IP invalide").waitFor({ timeout: 8000 }).catch(() => {})
check("protection : IP invalide refusée", await page.getByText("Adresse IP invalide").isVisible())
await page.goto(`${BASE}/admin/protection`, { waitUntil: "networkidle" })
await page.getByRole("listitem").filter({ hasText: "+21698111222" }).getByRole("button", { name: "Débloquer" }).click()
await page.waitForTimeout(1000)
check("protection : débloquer un numéro", db.landing_blocklist.find((b) => b.value === "21698111222").active === false)

// ---------------------------------------------------------------- intégrations
await page.goto(`${BASE}/admin/integrations`, { waitUntil: "networkidle" })
const meta = page.locator("section").filter({ hasText: "Meta (Facebook / Instagram)" }).first()
await meta.locator('input[name="pixelId"]').fill("tarhouni.hassene@gmail.com")
await meta.getByRole("button", { name: "Enregistrer" }).click()
await meta.getByText(/15 à 17 chiffres/).first().waitFor({ timeout: 8000 }).catch(() => {})
check("intégrations : adresse e-mail refusée comme ID de pixel", db.landing_integrations.length === 0)
await meta.locator('input[name="pixelId"]').fill("1674012850599992")
const token = `EAA${"B".repeat(150)}`
await meta.locator('input[name="token"]').fill(token)
await meta.getByRole("button", { name: "Enregistrer" }).click()
await meta.getByText(/Enregistré\./).waitFor({ timeout: 8000 }).catch(() => {})
const saved = db.landing_integrations.find((i) => i.provider === "meta")
check("intégrations : jeton enregistré chiffré (jamais en clair)", Boolean(saved) && saved.token_ciphertext.startsWith("v1:") && !JSON.stringify(db).includes(token) && saved.token_last4 === "BBBB")
await page.goto(`${BASE}/admin/integrations`, { waitUntil: "networkidle" })
check("intégrations : l'écran n'affiche que « ••••BBBB »", (await page.content()).includes("••••BBBB") && !(await page.content()).includes(token))

// ---------------------------------------------------------------- équipe, modèles, compte
await page.goto(`${BASE}/admin/equipe`, { waitUntil: "networkidle" })
await page.fill('input[name="email"]', "nouveau@easy2book.tn")
await page.fill('input[name="full_name"]', "Nouvel Agent")
await page.getByRole("button", { name: "Ajouter le membre" }).click()
await page.getByText(/mot de passe provisoire/i).first().waitFor({ timeout: 8000 }).catch(() => {})
const temp = (await page.locator("code").filter({ hasText: /^[A-Za-z0-9]{14}$/ }).first().innerText().catch(() => "")).trim()
check("équipe : membre ajouté, mot de passe provisoire de 14 caractères affiché", temp.length === 14 && db.landing_staff.some((s) => s.email === "nouveau@easy2book.tn" && s.role === "agent"))
check("équipe : le mot de passe n'est écrit ni en base ni dans le journal", !JSON.stringify(db).includes(temp) && db.landing_admin_log.some((l) => l.summary.includes("nouveau@easy2book.tn")))
await page.goto(`${BASE}/admin/equipe`, { waitUntil: "networkidle" })
await page.getByRole("row", { name: /nouveau@easy2book.tn/ }).getByRole("button", { name: /Désactiver/ }).click()
await page.waitForTimeout(1000)
check("équipe : désactiver l'accès d'un membre", db.landing_staff.find((s) => s.email === "nouveau@easy2book.tn").active === false)
check("équipe : l'administrateur connecté ne peut pas se désactiver (pas de bouton)", (await page.getByRole("row", { name: /direction@easy2book.tn/ }).getByRole("button", { name: /Désactiver/ }).count()) === 0)

await page.goto(`${BASE}/admin/modeles`, { waitUntil: "networkidle" })
const form = page.locator("form").filter({ hasText: "Enregistrer" }).first()
await form.locator('input[name="title"]').fill("Relance J+3")
await form.locator('textarea[name="body"]').fill("Bonjour {prenom}, avez-vous pu réfléchir à {offre} ? ({ref})")
await form.getByRole("button", { name: "Enregistrer" }).click()
await page.getByText("Modèle enregistré").first().waitFor({ timeout: 8000 }).catch(() => {})
check("modèles : nouveau modèle enregistré", db.landing_message_templates.some((t) => t.title === "Relance J+3"))

await page.goto(`${BASE}/admin/compte`, { waitUntil: "networkidle" })
await page.fill('input[name="password"]', "NouveauMdp-2027")
await page.fill('input[name="confirm"]', "autre-chose-123")
await page.getByRole("button", { name: "Changer le mot de passe" }).click()
await page.getByText("ne correspondent pas").waitFor({ timeout: 8000 }).catch(() => {})
check("compte : deux mots de passe différents refusés", await page.getByText("ne correspondent pas").isVisible())
await page.fill('input[name="confirm"]', "NouveauMdp-2027")
await page.getByRole("button", { name: "Changer le mot de passe" }).click()
await page.getByText("Mot de passe modifié").waitFor({ timeout: 8000 }).catch(() => {})
check("compte : mot de passe changé", fake.users.find((u) => u.email === ADMIN.email).password === "NouveauMdp-2027")
fake.users.find((u) => u.email === ADMIN.email).password = ADMIN.password

// ---- Canaux (lot C) : état réel de chaque canal, lecture seule ----
{
  await page.goto(`${BASE}/admin/canaux`, { waitUntil: "networkidle" })
  check("canaux : lien « Canaux » dans le menu", await side.getByRole("link", { name: "Canaux", exact: true }).isVisible())
  check("canaux : 7 canaux listés", (await page.locator('[data-testid="channel-row"]').count()) === 7)
  const st = async (label) => (await page.locator('[data-testid="channel-row"]', { hasText: label }).first().getAttribute("data-state"))
  check("canaux : Messenger et Instagram « non connectés » (aucune intégration)", (await st("Facebook Messenger")) === "not_connected" && (await st("Instagram Direct")) === "not_connected")
  check("canaux : le téléphone est présenté comme saisie manuelle", (await st("Téléphone")) === "manual")
  check("canaux : les formulaires reçoivent des leads réels du jeu de données", (await st("Landing pages et formulaires")) === "receiving", String(await st("Landing pages et formulaires")))
  check("canaux : la page n'a écrit aucune donnée", !fake.calls.some((c) => /^(POST|PATCH|DELETE)/.test(c) && c.includes("/canaux")))
}
// ---- À traiter (lot B) : liste de travail issue des règles de relance, lecture seule, sans téléphone ----
{
  await page.goto(`${BASE}/admin/a-traiter`, { waitUntil: "networkidle" })
  check("à traiter : lien « À traiter » dans le menu", await side.getByRole("link", { name: "À traiter", exact: true }).isVisible())
  const rows = await page.locator('[data-testid="todo-row"]').count()
  check("à traiter : des alertes sont listées pour les dossiers ouverts du jeu de données", rows > 0, String(rows))
  const todoText = await page.locator("main, body").first().innerText()
  const phones = db.landing_leads.map((l) => String(l.phone ?? "")).filter((p) => p.length >= 8)
  check("à traiter : aucun téléphone de client affiché", phones.every((p) => !todoText.includes(p)))
  check("à traiter : la page n'a écrit aucune donnée", !fake.calls.some((c) => /^(POST|PATCH|DELETE)/.test(c) && c.includes("/a-traiter")))
  check("à traiter : un dossier réservé ou perdu n'apparaît pas", !db.landing_leads.filter((l) => ["reserve", "gagne", "perdu"].includes(l.status)).some((l) => todoText.includes(l.ref)))
}
// ---- Doublons de dossiers (G3) : signaler, double regard, confirmer, rouvrir, contrôle de réservation, aucune suppression ----
{
  const ADMIN_UID = db.landing_staff.find((u) => u.email === ADMIN.email).user_id, AGENT_UID = db.landing_staff.find((u) => u.email === AGENT.email).user_id
  const proto = { ...db.landing_leads[0] }
  const mk = (n, o) => { const row = { ...proto, id: `99999999-9999-4999-8999-${String(n).padStart(12, "0")}`, ref: `E2B-DUP${String(n).padStart(3, "0")}`, status: "contacte", product: "omra", offer: "الفوج الأول — 27 جانفي 2027", offer_id: null, booking_value: null, booked_at: null, notes: "note commerciale à conserver", assigned_to: null, is_test: false, duplicate_of: null, duplicate_confirmed_at: null, ...o }; db.landing_leads.push(row); return row }
  const t0 = Date.now() - 3600_000
  const L1 = mk(1, { phone: "21699000001", created_at: new Date(t0).toISOString(), lead_day: new Date(t0).toISOString().slice(0, 10) })
  const L2 = mk(2, { phone: "21699000001", created_at: new Date(t0 + 300_000).toISOString(), lead_day: new Date(t0).toISOString().slice(0, 10) })
  const L3 = mk(3, { phone: "21699000002", created_at: new Date(t0).toISOString() })
  const L4 = mk(4, { phone: "21699000002", created_at: new Date(t0 + 300_000).toISOString() })
  const L5 = mk(5, { phone: "21699000003", created_at: new Date(t0).toISOString(), status: "reserve", booking_value: 500, booked_at: new Date(t0).toISOString() })
  const L6 = mk(6, { phone: "21699000003", created_at: new Date(t0 + 86_400_000 / 2).toISOString() })
  const sessionSum = async (p) => (await p.locator("main, body").first().innerText())
  // 1. candidat détecté, signalement par l'administrateur
  await page.goto(`${BASE}/admin/leads/${L2.id}`, { waitUntil: "networkidle" })
  check("doublons : le candidat est détecté (règle technique 15 min, confiance élevée), sans affirmation", (await page.locator('[data-testid="dup-candidate"]').innerText()).includes("Technique") && (await page.locator('[data-testid="duplicates"]').innerText()).includes("jamais une preuve"))
  await page.getByRole("button", { name: /Signaler comme doublon potentiel de/ }).click()
  await page.waitForURL(/ok=/, { timeout: 15000 })
  const r1 = db.landing_duplicate_reviews.find((r) => r.lead_id === L2.id)
  check("doublons : signalement créé (signalé, règle technique, par l'administrateur) ; le statut du dossier ne change PAS", r1?.status === "signale" && r1.rule === "technique_15min" && r1.reported_by === ADMIN_UID && db.landing_leads.find((l) => l.id === L2.id).status === "contacte")
  check("doublons : D1 — l'auteur du signalement n'a PAS de bouton « Confirmer » et voit « un autre responsable »", (await page.locator('[data-testid="dup-review"]').getByRole("button", { name: "Confirmer" }).count()) === 0 && (await page.locator('[data-testid="dup-review"]').innerText()).includes("double regard"))
  // 2. signalement d'un conseiller : l'administrateur confirme depuis la page des doublons
  db.landing_duplicate_reviews.push({ id: 900, organization_id: L3.organization_id, lead_id: L4.id, primary_lead_id: L3.id, rule: "technique_15min", confidence: "elevee", status: "signale", reason: null, reported_by: AGENT_UID, reported_at: new Date().toISOString(), decided_by: null, decided_at: null, decision_note: null, purchase_state: null })
  await page.goto(`${BASE}/admin/doublons`, { waitUntil: "networkidle" })
  const rows = page.locator('[data-testid="dup-row"]')
  check("doublons : page des signalements — les signalements à examiner sont listés (dont les 2 de ce parcours) ; UN SEUL bouton « Confirmer » : celui du signalement d'un autre (jamais le sien)", (await rows.count()) >= 2 && (await page.getByRole("button", { name: "Confirmer" }).count()) === 1)
  await page.getByRole("button", { name: "Confirmer" }).click()
  await page.waitForURL(/ok=/, { timeout: 15000 })
  const l4 = db.landing_leads.find((l) => l.id === L4.id)
  check("doublons : confirmé → le dossier porte duplicate_of ; son STATUT et sa NOTE sont intacts ; rien n'est supprimé", l4.duplicate_of === L3.id && l4.status === "contacte" && l4.notes === "note commerciale à conserver" && db.landing_leads.some((l) => l.id === L4.id))
  await page.goto(`${BASE}/admin/leads/${L4.id}`, { waitUntil: "networkidle" })
  check("doublons : la fiche reste consultable avec la mention « Doublon confirmé » et l'explication des chiffres", (await page.locator('[data-testid="duplicate-confirmed"]').innerText()).includes("n'est plus compté dans les ventes"))
  await page.goto(`${BASE}/admin/pipeline`, { waitUntil: "networkidle" })
  check("doublons : le doublon confirmé n'apparaît plus dans le pipeline", !(await page.content()).includes(L4.ref))
  // 3. l'administrateur rouvre la décision
  await page.goto(`${BASE}/admin/doublons?statut=confirme`, { waitUntil: "networkidle" })
  await page.getByRole("button", { name: /Rouvrir/ }).click()
  await page.waitForURL(/ok=/, { timeout: 15000 })
  check("doublons : D2 — l'administrateur rouvre : le dossier redevient comptable, le signalement repasse à « signalé »", db.landing_leads.find((l) => l.id === L4.id).duplicate_of === null && db.landing_duplicate_reviews.find((r) => r.id === 900).status === "signale")
  // 4. contrôle de réservation : un autre dossier du même client est déjà réservé pour la même offre
  await page.goto(`${BASE}/admin/leads/${L6.id}`, { waitUntil: "networkidle" })
  const statusForm = page.locator("form").filter({ hasText: "Changer le statut" })
  await statusForm.locator('select[name="status"]').selectOption("reserve")
  await statusForm.locator('input[name="booking_value"]').fill("500")
  await statusForm.getByRole("button", { name: "Enregistrer" }).click()
  await page.waitForURL(/erreur=/, { timeout: 15000 })
  check("doublons : réservation en double — l'enregistrement S'ARRÊTE avec le message et rien n'est écrit", (await page.content()).includes("Réservation possible en double") && db.landing_leads.find((l) => l.id === L6.id).status === "contacte" && db.landing_leads.find((l) => l.id === L6.id).booked_at === null)
  await page.goto(`${BASE}/admin/leads/${L6.id}`, { waitUntil: "networkidle" })
  const statusForm2 = page.locator("form").filter({ hasText: "Changer le statut" })
  await statusForm2.locator('select[name="status"]').selectOption("reserve")
  await statusForm2.locator('input[name="booking_value"]').fill("500")
  await statusForm2.locator('input[name="distinct_reason"]').fill("deuxième départ pour la même famille")
  await statusForm2.getByRole("button", { name: "Enregistrer" }).click()
  await page.waitForURL(/ok=/, { timeout: 15000 })
  check("doublons : « réservation distincte » avec motif — la réservation est enregistrée et la décision tracée", db.landing_leads.find((l) => l.id === L6.id).status === "reserve" && db.landing_lead_activities.some((a) => a.lead_id === L6.id && String(a.body ?? "").includes("Réservation distincte confirmée")))
  check("doublons : aucun dossier supprimé, aucune requête DELETE vers les dossiers ou les signalements", !fake.calls.some((c) => c.startsWith("DELETE") && /landing_leads|landing_duplicate_reviews/.test(c)) && [L1, L2, L3, L4, L5, L6].every((x) => db.landing_leads.some((l) => l.id === x.id)))
  check("doublons : traces sans numéro de téléphone (journal d'audit)", !JSON.stringify(db.landing_admin_log.filter((l) => l.area === "doublons")).match(/2169900000/))
}
// ---------------------------------------------------------------- export
// ---- Conversations (migration 0029) : saisie d'un lot, d'une conversation reliée, annulation ; aucun numéro affiché ----
{
  await page.goto(`${BASE}/admin/conversations`, { waitUntil: "networkidle" })
  check("conversations : lien « Conversations » dans le menu", await side.getByRole("link", { name: "Conversations", exact: true }).isVisible())
  check("conversations : page affichée, aucune conversation au départ", (await page.getByRole("heading", { name: "Conversations" }).count()) >= 1 && (await page.locator('[data-testid="conv-row"]').count()) === 0)
  await page.locator('form[aria-labelledby="lot-title"] select[name="channel"]').selectOption("whatsapp")
  await page.locator('form[aria-labelledby="lot-title"] input[name="campaign"]').fill("omra-ramadan-2027-fb")
  await page.locator('form[aria-labelledby="lot-title"] input[name="count"]').fill("12")
  await page.locator('form[aria-labelledby="lot-title"] button').click()
  await page.waitForURL(/ok=/, { timeout: 15000 })
  const lotRow = db.landing_conversations.find((c) => c.kind === "lot")
  check("conversations : lot enregistré (12, WhatsApp) avec son auteur, sans fiche", lotRow?.conversation_count === 12 && lotRow.channel === "whatsapp" && Boolean(lotRow.created_by) && !lotRow.lead_id)
  await page.goto(`${BASE}/admin/conversations`, { waitUntil: "networkidle" }) // URL propre : sinon « ok= » déjà présent dans l'adresse validerait l'attente trop tôt
  const lead1 = db.landing_leads.find((l) => l.id === LEAD(1))
  await page.locator('form[aria-labelledby="indiv-title"] select[name="channel"]').selectOption("messenger")
  await page.locator('form[aria-labelledby="indiv-title"] input[name="ref"]').fill(lead1.ref)
  await page.locator('form[aria-labelledby="indiv-title"] button').click()
  await page.waitForURL(/ok=/, { timeout: 15000 })
  const indiv = db.landing_conversations.find((c) => c.kind === "individuelle")
  check("conversations : conversation reliée à la fiche par sa référence, une seule conversation", indiv?.lead_id === LEAD(1) && indiv.conversation_count === 1)
  check("conversations : aucune colonne de téléphone, de nom ni de texte écrite en base", db.landing_conversations.every((c) => !Object.keys(c).some((k) => /phone|name|email|text|body/i.test(k))))
  const text = await page.locator("main, body").first().innerText()
  check("conversations : aucun numéro de téléphone affiché dans la page", !/\+?\d{8,}/.test(text.replace(/\d{4}-\d{2}-\d{2}/g, "")) && !text.includes(String(lead1.phone ?? "§§")))
  await page.goto(`${BASE}/admin/conversations`, { waitUntil: "networkidle" }) // URL propre : sinon « ok= » déjà présent dans l'adresse validerait l'attente trop tôt
  check("conversations : 2 lignes (lot + conversation) et indicateur « 13 » conversations", (await page.locator('[data-testid="conv-row"]').count()) === 2 && (await page.locator('[data-testid="conv-stat"]').first().innerText()).trim() === "13")
  check("conversations : le lot ne crée aucun prospect (1 seul prospect : la fiche reliée)", (await page.locator('[data-testid="conv-stat"]').nth(1).innerText()).trim() === "1")
  check("conversations : journal d'audit écrit sans numéro", db.landing_admin_log.some((l) => l.area === "conversations") && !JSON.stringify(db.landing_admin_log.filter((l) => l.area === "conversations")).includes(String(lead1.phone ?? "§§")))
  await page.goto(`${BASE}/admin/conversations`, { waitUntil: "networkidle" }) // URL propre : sinon « ok= » déjà présent dans l'adresse validerait l'attente trop tôt
  await page.locator('[data-testid="conv-row"]').first().getByRole("button", { name: "Annuler" }).click()
  await page.waitForURL(/ok=/, { timeout: 15000 })
  check("conversations : annulation = statut « annulee », la ligne reste (jamais supprimée)", db.landing_conversations.length === 2 && db.landing_conversations.some((c) => c.status === "annulee"))
  check("conversations : aucune requête DELETE vers la table", !fake.calls.some((c) => c.startsWith("DELETE") && c.includes("landing_conversations")))
  await page.goto(`${BASE}/admin/conversations`, { waitUntil: "networkidle" })
  await page.locator('form[aria-labelledby="indiv-title"] input[name="ref"]').fill("E2B-ZZZZZZ")
  await page.locator('form[aria-labelledby="indiv-title"] button').click()
  await page.waitForURL(/erreur=/, { timeout: 15000 })
  check("conversations : référence inconnue refusée, rien d'écrit", db.landing_conversations.length === 2)
}
const exp = await page.request.get(`${BASE}/admin/export`)
check("export CSV : accessible à l'administrateur", exp.status() === 200 && (exp.headers()["content-type"] || "").includes("csv"), String(exp.status()))

// déconnexion
await page.getByRole("button", { name: "Déconnexion" }).first().click()
await page.waitForURL(/\/admin\/login/, { timeout: 10000 }).catch(() => {})
check("déconnexion : retour à la page de connexion", page.url().includes("/admin/login"))
await page.goto(`${BASE}/admin/catalogue`)
check("déconnecté : /admin/catalogue protégé", page.url().includes("/admin/login"))
await ctx.close()

// ---------------------------------------------------------------- agent : droits limités
{
  const { ctx: actx, page: ap } = await session(AGENT)
  const aside = ap.locator("aside")
  check("agent : menu sans Catalogue, Intégrations, Équipe…", (await aside.getByRole("link", { name: /Intégrations|Offres et catégories|Équipe|Protection|Codes promo|Modèles|Export/ }).count()) === 0)
  check("agent : voit Leads, Pipeline, Statistiques", (await aside.getByRole("link", { name: "Pipeline", exact: true }).isVisible()) && (await aside.getByRole("link", { name: "Statistiques", exact: true }).isVisible()))
  for (const path of ["/admin/integrations", "/admin/catalogue", "/admin/equipe", "/admin/promos", "/admin/protection", "/admin/modeles"]) {
    await ap.goto(`${BASE}${path}`, { waitUntil: "networkidle" })
    if (!(await ap.getByText("réservée aux administrateurs").isVisible())) check(`agent : ${path} refusé`, false)
  }
  check("agent : pas de menu « Doublons » ; la page des signalements lui est refusée (il signale, il ne décide pas)", (await aside.getByRole("link", { name: "Doublons", exact: true }).count()) === 0 && (await (async () => { await ap.goto(`${BASE}/admin/doublons`, { waitUntil: "networkidle" }); return (await ap.locator("body").innerText()).includes("réservée aux responsables") })()))
  const aexp = await ap.request.get(`${BASE}/admin/export`)
  check("agent : export CSV refusé (403)", aexp.status() === 403, String(aexp.status()))
  const before = db.landing_integrations.length
  await ap.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
  check("agent : accède aux leads", (await ap.locator('input[name="ids"]').count()) > 0 && db.landing_integrations.length === before)
  // ---- L3 (décision Q8-A) : l'employé ne voit et n'ouvre que les dossiers qui lui sont ACTUELLEMENT affectés
  const AG = db.landing_staff.find((u) => u.email === AGENT.email).user_id
  const mineL = db.landing_leads.filter((l) => l.assigned_to === AG)
  const theirsL = db.landing_leads.filter((l) => l.assigned_to !== AG)
  const body = async (path) => { const r = await ap.goto(`${BASE}${path}`, { waitUntil: "networkidle" }); return { status: r?.status(), text: await ap.locator("body").innerText() } }
  const lastNames = (rows) => rows.map((l) => l.first_name).filter((n) => n && n.length > 3)
  {
    const home = await body("/admin")
    check("L3 employé : la liste ne contient que ses dossiers", (await ap.locator('input[name="ids"]').count()) === mineL.length && mineL.length >= 2, `${await ap.locator('input[name="ids"]').count()} / ${mineL.length}`)
    check("L3 employé : aucun nom de dossier d'un collègue ou non affecté dans la liste", lastNames(theirsL).every((n) => !home.text.includes(n)))
    check("L3 employé : pas de carte « Non assignés », pas de filtre « Tous responsables », pas de liste de collègues", !home.text.includes("Non assignés") && (await ap.locator('select[name="assigned"]').count()) === 0)
    const direct = await body(`/admin/leads/${theirsL.find((l) => l.status !== "reserve").id}`)
    check("L3 employé : URL directe d'un dossier d'un collègue / non affecté → 404 neutre, sans nom, sans montant", direct.status === 404 && lastNames(theirsL).every((n) => !direct.text.includes(n)) && !direct.text.includes("collègue"), String(direct.status))
    const bookedOther = theirsL.find((l) => l.booking_value)
    const direct2 = await body(`/admin/leads/${bookedOther.id}`)
    check("L3 employé : URL directe d'un dossier réservé d'un collègue → 404, montant non affiché", direct2.status === 404 && !direct2.text.includes(String(bookedOther.booking_value)))
    const own = await body(`/admin/leads/${mineL[0].id}`)
    check("L3 employé : son propre dossier s'ouvre", own.status === 200 && own.text.includes(mineL[0].first_name))
    const st = await body("/admin/stats")
    const ownRev = mineL.filter((l) => l.booking_value && ["reserve", "gagne"].includes(l.status)).reduce((a, l) => a + Number(l.booking_value), 0)
    const fmt = (n) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n).replace(/[\u202f\u00a0]/g, " ")
    const stNorm = st.text.replace(/[\u202f\u00a0]/g, " ")
    check("L3 employé : « Mes chiffres » (ses dossiers), sans onglets de l'organisation", st.text.includes("Mes chiffres") && (await ap.getByRole("link", { name: /Équipe \| Suivi|Niches|WhatsApp/ }).count()) === 0)
    check("L3 employé : son chiffre d'affaires = ses dossiers seulement (jamais celui de l'organisation)", stNorm.includes(fmt(ownRev)) && !stNorm.includes(fmt(ownRev + 7800)) && ownRev > 0, fmt(ownRev))
    for (const v of ["equipe", "whatsapp", "niches", "entonnoir", "offres"]) {
      await body(`/admin/stats?view=${v}`)
      const main = await ap.locator("main").innerText()
      if (!main.includes("Mes chiffres") || /Direction|Clics WhatsApp|Niche|Membre/.test(main)) check(`L3 employé : /admin/stats?view=${v} ne révèle rien de l'organisation`, false, main.slice(0, 160))
    }
    const pipe = await body("/admin/pipeline")
    check("L3 employé : le pipeline ne montre que ses dossiers", lastNames(theirsL).every((n) => !pipe.text.includes(n)))
    const cl = await body("/admin/clients")
    check("L3 employé : la liste clients ne montre que ses clients", lastNames(theirsL).every((n) => !cl.text.includes(n)))
    const seg = await body("/admin/segments")
    check("L3 employé : segments (dont Niveau / VIP) refusés, absents du menu", seg.text.includes("Accès réservé") && (await aside.getByRole("link", { name: "Segments", exact: true }).count()) === 0)
    const foreignClient = await body(`/admin/clients/${theirsL.find((l) => l.phone && !mineL.some((m) => m.phone === l.phone)).phone}`)
    check("L3 employé : fiche client d'un autre client → aucune donnée (pas de nom, pas de montant)", lastNames(theirsL).every((n) => !foreignClient.text.includes(n)))
    const todo = await body("/admin/a-traiter")
    check("L3 employé : « À traiter » = ses dossiers seulement", !todo.text.includes("Accès réservé") && lastNames(theirsL).every((n) => !todo.text.includes(n)))
    const conv = await body("/admin/conversations")
    check("L3 employé : conversations de l'organisation refusées", conv.text.includes("Accès réservé"))
    // P4 : doublon de réservation avec un dossier d'un collègue → message neutre (ni référence, ni montant, ni nom)
    const mine3 = mineL.find((l) => l.status === "contacte" && l.phone)
    const colleague = { ...mine3, id: "88888888-8888-4888-8888-000000000001", ref: "E2B-COLL01", first_name: "Collegue", assigned_to: db.landing_staff.find((u) => u.email === ADMIN.email).user_id, status: "reserve", booking_value: 31337, booked_at: new Date().toISOString(), notes: null }
    db.landing_leads.push(colleague)
    await ap.goto(`${BASE}/admin/leads/${mine3.id}`, { waitUntil: "networkidle" })
    const sf = ap.locator("form").filter({ hasText: "Changer le statut" })
    await sf.locator('select[name="status"]').selectOption("reserve")
    await sf.locator('input[name="booking_value"]').fill("500")
    await sf.getByRole("button", { name: "Enregistrer" }).click()
    await ap.waitForURL(/erreur=/, { timeout: 15000 })
    const dupTxt = await ap.locator("body").innerText()
    check("L3 P4 : réservation en double détectée MÊME si le dossier est celui d'un collègue, l'écriture s'arrête", dupTxt.includes("Réservation possible en double") && db.landing_leads.find((l) => l.id === mine3.id).status === "contacte")
    check("L3 P4 : le message ne révèle ni référence, ni montant, ni nom du dossier du collègue", !dupTxt.includes("E2B-COLL01") && !dupTxt.includes("31337") && !dupTxt.includes("31 337") && !dupTxt.includes("Collegue"))
    db.landing_leads.splice(db.landing_leads.findIndex((l) => l.id === colleague.id), 1)
    // P6 : réaffectation par un responsable → le dossier disparaît (liste, URL directe, chiffres) ; l'historique reste en base
    const moved = mineL.find((l) => l.status === "reserve" && l.booking_value)
    db.landing_leads.find((l) => l.id === moved.id).assigned_to = db.landing_staff.find((u) => u.email === ADMIN.email).user_id
    const actsBefore = db.landing_lead_activities.filter((a) => a.lead_id === moved.id).length
    const gone = await body(`/admin/leads/${moved.id}`)
    check("L3 P6 : après réaffectation, l'ancien employé n'ouvre plus le dossier (404)", gone.status === 404)
    const st2 = (await body("/admin/stats")).text.replace(/[\u202f\u00a0]/g, " ")
    check("L3 P6 : après réaffectation, le montant sort de ses chiffres", !st2.includes(fmt(Number(moved.booking_value))))
    check("L3 P6 : l'historique du dossier reste conservé dans le journal", db.landing_lead_activities.filter((a) => a.lead_id === moved.id).length === actsBefore)
    db.landing_leads.find((l) => l.id === moved.id).assigned_to = AG
    // actions : modification d'un dossier d'un collègue par POST direct → refus neutre, rien écrit
    const victim = theirsL.find((l) => l.status === "nouveau")
    const beforeNotes = db.landing_lead_activities.length
    const res = await ap.request.post(`${BASE}/admin`, { form: { id: victim.id, body: "tentative", bulk: "assign:me", ids: victim.id }, failOnStatusCode: false, maxRedirects: 0 }).catch(() => null)
    check("L3 employé : prise d'un dossier d'un collègue / libre par action groupée : aucun effet", db.landing_leads.find((l) => l.id === victim.id).assigned_to !== AG && db.landing_lead_activities.length === beforeNotes && (res === null || res.status() < 500))
  }
  await actx.close()
}

// ---------------------------------------------------------------- mobile : menu tiroir
{
  const { ctx: mctx, page: mp } = await session(ADMIN, { width: 390, height: 844 })
  check("mobile : barre haute avec bouton menu, sans menu latéral visible", (await mp.getByRole("button", { name: "Ouvrir le menu" }).isVisible()) && !(await mp.locator("aside").isVisible()))
  await mp.getByRole("button", { name: "Ouvrir le menu" }).click()
  check("mobile : le tiroir affiche le menu", await mp.getByRole("dialog").getByRole("link", { name: "Pipeline", exact: true }).isVisible())
  await mp.getByRole("dialog").getByRole("link", { name: "Pipeline", exact: true }).click()
  await mp.waitForURL(/\/admin\/pipeline/)
  await settle(mp)
  check("mobile : le tiroir se ferme après le choix d'une page", (await mp.getByRole("dialog").count()) === 0)
  await mp.getByRole("button", { name: "Ouvrir le menu" }).click()
  await mp.keyboard.press("Escape")
  const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  check("mobile : aucun défilement horizontal de la page", !overflow)
  await mctx.close()
}

// ---------------------------------------------------------------- lead de test : exclu des statistiques, de l'entonnoir et de la rentabilité (e2e)
// Scénario : relevé des chiffres → création d'un lead depuis le CRM → marqué « test » → réservé avec un montant → mêmes chiffres partout ;
// puis la marque est retirée (les chiffres CHANGENT : le test est sensible) et reposée (retour aux chiffres de départ).
{
  const { ctx: tctx, page: tp } = await session(ADMIN)
  const from = new Date(Date.now() - 40 * 86400000).toISOString().slice(0, 10)
  const to = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  const mainText = async (path) => {
    await tp.goto(`${BASE}${path}`, { waitUntil: "networkidle" })
    return (await tp.locator("main").innerText()).replace(/\s+/g, " ")
  }
  const snapshot = async () => {
    const marketing = await mainText(`/admin/stats?from=${from}&to=${to}`)
    await tp.goto(`${BASE}/admin/stats?view=entonnoir&from=${from}&to=${to}`, { waitUntil: "networkidle" })
    const funnel = await tp.locator("[data-step]").evaluateAll((els) => els.map((e) => `${e.getAttribute("data-step")}=${e.querySelector("[data-count]").textContent}`).join(","))
    const profit = await mainText(`/admin/rentabilite/analyse?dim=product&from=${from}&to=${to}`)
    const received = Number(/(\d+)\s+Leads reçus/.exec(marketing)?.[1] ?? NaN)
    const revenue = /Chiffre d'affaires\s+([\d\s  ]+)\s*TND/.exec(marketing)?.[1]?.replace(/\s/g, "") ?? "?"
    return { marketing, funnel, profit, received, revenue }
  }
  const S0 = await snapshot()
  check("lead de test : chiffres de départ relevés (statistiques, entonnoir, rentabilité)", Number.isFinite(S0.received) && S0.funnel.startsWith("recus=") && S0.profit.length > 50, `${S0.received} ${S0.funnel}`)
  const leadsBefore = db.landing_leads.length
  const callsBefore = fake.calls.length

  // création depuis le CRM (canal « WhatsApp »), puis marque « test » AVANT toute réservation
  await tp.goto(`${BASE}/admin/leads/new`, { waitUntil: "networkidle" })
  await tp.fill('input[name="name"]', "TEST Exclusion E2E")
  await tp.fill('input[name="phone"]', "+21620000099")
  await tp.selectOption('select[name="product"]', "omra")
  await tp.selectOption('select[name="source"]', "whatsapp")
  await Promise.all([tp.waitForURL(/\/admin\/leads\/[0-9a-f-]{36}/, { timeout: 15000 }), tp.getByRole("button", { name: "Créer le lead" }).click()])
  const testLead = db.landing_leads[db.landing_leads.length - 1]
  check("lead de test : créé depuis le CRM, pas encore marqué test, sans consentement de suivi", db.landing_leads.length === leadsBefore + 1 && `${testLead.first_name} ${testLead.last_name}`.includes("TEST Exclusion") && !testLead.is_test && testLead.tracking_consent === false, JSON.stringify({ f: testLead.first_name, l: testLead.last_name, t: testLead.is_test, c: testLead.tracking_consent }))
  await tp.getByRole("button", { name: "Marquer comme test" }).click()
  await tp.getByTestId("test-badge").waitFor({ timeout: 15000 }) // l'adresse porte déjà « ?ok= » après la création : on attend le badge
  check("lead de test : marqué test (badge « exclu des analyses », historique tracé)", testLead.is_test === true && (await tp.getByTestId("test-badge").isVisible()) && db.landing_lead_activities.some((a) => a.lead_id === testLead.id && /TEST/.test(a.body ?? "")), JSON.stringify({ t: testLead.is_test, b: await tp.getByTestId("test-badge").count(), a: db.landing_lead_activities.filter((x) => x.lead_id === testLead.id).map((x) => x.body) }))
  await tp.selectOption('select[name="status"]', "reserve")
  await tp.fill('input[name="booking_value"]', "7777")
  await tp.locator("form").filter({ hasText: "Changer le statut" }).getByRole("button", { name: "Enregistrer" }).click()
  await tp.getByText(/Statut enregistré/).waitFor({ timeout: 10000 }).catch(() => {})
  check("lead de test : réservé avec un montant de 7 777 TND", testLead.status === "reserve" && Number(testLead.booking_value) === 7777 && Boolean(testLead.booked_at))

  const bookedAt = testLead.booked_at
  const S1 = await snapshot()
  check("lead de test marqué : « Leads reçus » et chiffre d'affaires inchangés dans les statistiques", S1.received === S0.received && S1.revenue === S0.revenue && S1.marketing === S0.marketing, `${S0.received}/${S0.revenue} → ${S1.received}/${S1.revenue}`)
  check("lead de test marqué : entonnoir inchangé (reçus, réservés, gagnés)", S1.funnel === S0.funnel, `${S0.funnel} → ${S1.funnel}`)
  check("lead de test marqué : indicateurs de rentabilité inchangés (leads, réservations, commissions, marge)", S1.profit === S0.profit)

  // contre-épreuve : sans la marque « test », le même lead MODIFIE les chiffres
  await tp.goto(`${BASE}/admin/leads/${testLead.id}`, { waitUntil: "networkidle" })
  await Promise.all([tp.waitForURL(/ok=/, { timeout: 15000 }), tp.getByRole("button", { name: "Retirer la marque test" }).click()])
  const S2 = await snapshot()
  check("contre-épreuve : marque retirée → un lead de plus et 7 777 TND dans les statistiques", testLead.is_test === false && S2.received === S0.received + 1 && S2.revenue !== S0.revenue, `${S0.received}/${S0.revenue} → ${S2.received}/${S2.revenue}`)
  check("contre-épreuve : marque retirée → l'entonnoir et la rentabilité changent", S2.funnel !== S0.funnel && S2.profit !== S0.profit)
  await tp.goto(`${BASE}/admin/leads/${testLead.id}`, { waitUntil: "networkidle" })
  await Promise.all([tp.waitForURL(/ok=/, { timeout: 15000 }), tp.getByRole("button", { name: "Marquer comme test" }).click()])
  const S3 = await snapshot()
  check("marque reposée : retour exact aux chiffres de départ (statistiques, entonnoir, rentabilité)", testLead.is_test === true && S3.marketing === S0.marketing && S3.funnel === S0.funnel && S3.profit === S0.profit)

  // valeurs métier recalculées depuis la base (et non lues dans le texte des pages) : seuls les leads réels comptent
  const inWindow = (l) => l.created_at >= `${from}T00:00:00` && l.created_at < new Date(Date.parse(`${to}T00:00:00Z`) + 86400000).toISOString() /* la date de fin est incluse (jour entier) */
  const realNow = db.landing_leads.filter((l) => !l.is_test && !l.duplicate_of && inWindow(l))
  check("lead de test marqué : « Leads reçus » = nombre de leads réels en base (le lead de test n'y est pas)", S3.received === realNow.length && !realNow.some((l) => l.id === testLead.id), `${S3.received} ≠ ${realNow.length} ; hors fenêtre : ${JSON.stringify(db.landing_leads.filter((l) => !l.is_test && !inWindow(l)).map((l) => [l.id.slice(-4), l.created_at]))} ; doublons : ${JSON.stringify(db.landing_leads.filter((l) => l.duplicate_of).map((l) => l.id.slice(-4)))}`)
  const realRevenue = realNow.filter((l) => l.status === "reserve" || l.status === "gagne").reduce((n, l) => n + Number(l.booking_value ?? 0), 0)
  check("contre-épreuve : le chiffre d'affaires affiché de départ ne contient pas les 7 777 TND du lead de test", !S3.revenue.includes("7777") || realRevenue >= 7777, `${S3.revenue} / ${realRevenue}`)
  // pas de doublon : une seule réservation, un seul changement de statut tracé, date de réservation stable, aucun lead dupliqué
  const mine = db.landing_lead_activities.filter((a) => a.lead_id === testLead.id)
  check("lead de test : une seule réservation, date de réservation stable, aucun doublon de lead ni d'événement", db.landing_leads.filter((l) => l.phone === testLead.phone).length === 1 && testLead.booked_at === bookedAt && mine.filter((a) => a.type === "status_change" && a.to_status === "reserve").length === 1, JSON.stringify(mine.map((a) => [a.type, a.body])))
  // isolation : le serveur testé tourne contre le FAUX Supabase local et n'a aucun jeton publicitaire (lu dans son propre environnement)
  let envProof = "indéterminé"
  try {
    for (const pid of readdirSync("/proc").filter((d) => /^\d+$/.test(d))) {
      const cmd = readFileSync(`/proc/${pid}/cmdline`, "utf8").replace(/\0/g, " ")
      if (!/next/.test(cmd) || !/(start|next-server)/.test(cmd) || !new RegExp(`${new URL(BASE).port}`).test(cmd)) continue
      const env = Object.fromEntries(readFileSync(`/proc/${pid}/environ`, "utf8").split("\0").filter(Boolean).map((e) => [e.slice(0, e.indexOf("=")), e.slice(e.indexOf("=") + 1)]))
      envProof = `${env.LANDING_SUPABASE_URL ?? "?"} meta=${Boolean(env.META_ACCESS_TOKEN)} tiktok=${Boolean(env.TIKTOK_ACCESS_TOKEN)}`
      break
    }
  } catch {}
  check("isolation : le serveur testé vise le faux Supabase local, sans jeton Meta ni TikTok", envProof === "indéterminé" || envProof === "http://127.0.0.1:54321 meta=false tiktok=false", envProof)
  console.log(`  preuve d'isolation : ${envProof}`)
  // aucune conversion publicitaire : pas de jeton Meta / TikTok dans l'environnement, aucune ligne de journal de conversion pour ce lead
  const convRows = (db.landing_conversion_log ?? []).filter((r) => r.lead_id === testLead.id)
  const adCalls = fake.calls.slice(callsBefore).filter((c) => /conversion_log/.test(c))
  check("lead de test : aucun jeton Meta / TikTok dans l'environnement du test", !process.env.META_ACCESS_TOKEN && !process.env.TIKTOK_ACCESS_TOKEN)
  check("lead de test : aucun événement Meta / TikTok (Lead, QualifiedLead, Purchase) journalisé ni tenté pendant tout le scénario", convRows.length === 0 && adCalls.length === 0, `${convRows.length} ${adCalls.length}`)
  await tctx.close()
}

if (fake.tenant) {
  // Mode « une organisation » (base après 0008) : le site doit avoir cloisonné TOUTES ses requêtes vers les tables d'entreprise
  const biz = fake.calls.filter((c) => fake.TENANT_TABLES.some((t) => c.split("?")[0].endsWith(`/rest/v1/${t}`)))
  const readsOrWrites = biz.filter((c) => !c.startsWith("POST "))
  const unscoped = readsOrWrites.filter((c) => !c.includes(`organization_id=eq.${fake.E2B_ORG}`))
  check(`cloisonnement : ${readsOrWrites.length} lectures / modifications de tables d'entreprise, toutes filtrées par organisation`, readsOrWrites.length > 50 && unscoped.length === 0, unscoped.slice(0, 3).join(" | "))
  check("cloisonnement : chaque insertion envoyée par le site porte organization_id (pas seulement le défaut de la base)", fake.postsWithoutOrg.length === 0, fake.postsWithoutOrg.join(","))
  const orgRows = fake.TENANT_TABLES.flatMap((t) => db[t] ?? [])
  check("cloisonnement : aucune ligne créée pendant le parcours hors organisation Easy2Book", orgRows.every((r) => r.organization_id === fake.E2B_ORG))
  check("cloisonnement : la sonde de mode n'est pas relancée à chaque requête (cache)", fake.calls.filter((c) => c.includes("/rest/v1/organizations")).length < 40, String(fake.calls.filter((c) => c.includes("/rest/v1/organizations")).length))
}
check("aucune erreur JavaScript dans le navigateur", errors.length === 0, errors.slice(0, 3).join(" | "))
await browser.close()
await fake.close()
console.log(failed ? `\n${failed} échec(s)` : "\nparcours admin OK")
process.exit(failed ? 1 : 0)
