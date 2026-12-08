// Contenu de la page « عمرة 25 يوم » (/omra-ramadan-25-jours). Source UNIQUE : le message du propriétaire du 08/12/2026
// (période 10 Ramadan → 5 Chawwal, du 17/02/2027 au 15/03/2027, hôtel de La Mecque Maysan Al Iltizam, hôtel de Médine Manazil Al Rahma,
// prix par personne : quadruple 5900, triple 6200, double 6500). Même rendu que /p/omra-ramadan-complet (LandingView, en-tête « split »),
// contenu fixe dans le code (aucune lecture ni écriture en base).
//
// NON repris tant que le propriétaire ne les a pas confirmés pour CETTE offre : vols, visa, encadrement, transferts, conditions de paiement,
// réductions, annulation, places restantes, date limite / compte à rebours, nombre de nuits par ville, avis. Ils sont « à confirmer ».
// HYPOTHÈSE déclarée : devise = dinar tunisien (TND), comme la page existante (/p/omra-ramadan-complet) ; à confirmer par le propriétaire.
import { defaultDesign, type DesignBlock, type PageDesign } from "@/lib/page-builder/design"
import { faqFor } from "@/lib/page-builder/faq"
import type { Category, PublicOffer } from "@/lib/server/catalog"

export const SLUG = "omra-ramadan-25-jours"
export const START = "2027-02-17"
export const END = "2027-03-15"
export const MAKKAH_HOTEL = "ميسان الملتزم"
export const MEDINA_HOTEL = "منازل الرحمة"
/** prix par personne fournis par le propriétaire (devise : hypothèse TND, voir en-tête) */
export const PRICES = { quadruple: 5900, triple: 6200, double: 6500 } as const

const PERIOD = "من 10 رمضان إلى 5 شوال 1448 هـ (من 17 فيفري إلى 15 مارس 2027)"

export const CATEGORY: Category = {
  id: "static-omra-ramadan-25-jours",
  slug: SLUG,
  name: "عمرة 25 يوم",
  product: "omra",
  lang: "ar",
  headline: "عمرة 25 يوم في رمضان وبداية شوال، بين مكة المكرمة والمدينة المنورة",
  description: `${PERIOD}. الإقامة في مكة المكرمة بفندق ${MAKKAH_HOTEL}، وفي المدينة المنورة بفندق ${MEDINA_HOTEL}. السعر للشخص حسب نوع الغرفة: رباعية، ثلاثية أو ثنائية.`,
  banner_desktop: null,
  banner_mobile: null,
  seo_title: "عمرة 25 يوم — من 10 رمضان إلى 5 شوال 2027 | Easy2Book 🕋",
  seo_description: `عمرة 25 يوم من 17 فيفري إلى 15 مارس 2027: فندق ${MAKKAH_HOTEL} بمكة وفندق ${MEDINA_HOTEL} بالمدينة. ابتداءً من 5900 د.ت للشخص. Easy2Book 98 140 514.`,
  visible: true,
  position: 0,
  updated_at: "2026-12-08T00:00:00.000Z",
}

const FEATURES = [PERIOD, `فندق مكة المكرمة: ${MAKKAH_HOTEL}`, `فندق المدينة المنورة: ${MEDINA_HOTEL}`]
const offer = (key: keyof typeof PRICES, name: string, occupancy: string, position: number): PublicOffer => ({
  id: `static-${SLUG}-${key}`, // pas un UUID : le formulaire n'envoie donc pas d'offer_id (le libellé de l'offre est transmis)
  category_id: null,
  product: "omra",
  name,
  sku: null,
  tag: null,
  destination: "مكة المكرمة والمدينة المنورة",
  departure_date: START,
  nights: null, // nombre de nuits (et répartition Mecque / Médine) non fourni : non affiché
  nights_detail: null,
  price: PRICES[key],
  price_before: null,
  seats_total: null, // aucune place restante annoncée (non fournie)
  seats_sold: 0,
  features: [...FEATURES, occupancy],
  description: null,
  image_url: null,
  visible: true,
  position,
})

export const OFFERS: PublicOffer[] = [
  offer("quadruple", "غرفة رباعية", "4 أشخاص في الغرفة", 0),
  offer("triple", "غرفة ثلاثية", "3 أشخاص في الغرفة", 1),
  offer("double", "غرفة ثنائية", "شخصان في الغرفة", 2),
]

const block = (id: string, type: DesignBlock["type"], title: string, over: Partial<DesignBlock> = {}): DesignBlock => ({
  id, type, title, text: "", items: [], images: [], cta: "form", ctaLabel: "", video: "", ...over,
})

export const SERVICES = [
  { title: `فندق ${MAKKAH_HOTEL} — مكة المكرمة`, text: "الإقامة في مكة المكرمة، حي العزيزية، منطقة محبس الجن، شارع الطحان. المسافة إلى المسجد الحرام: حوالي 2,7 كم (مسافة تقريبية).\nالإقامة بمكة المكرمة: من 10 رمضان إلى العيد." },
  { title: `فندق ${MEDINA_HOTEL} — المدينة المنورة`, text: "فندق اقتصادي في المدينة المنورة، يقع في منطقة المناخة على طريق السلام، على بُعد نحو 3 إلى 12 دقيقة سيرًا على الأقدام من المسجد النبوي.\nالموقع: 2365 طريق السلام، المناخة، المدينة المنورة 42311، قريب من الأسواق والمطاعم والخدمات.\nالإقامة بالمدينة المنورة: من يوم العيد إلى يوم سفر العودة." },
  { title: "الطيران", text: "تونس – جدة، ثم المدينة المنورة – تونس، على متن الخطوط القطرية، مع توقف بالدوحة في الذهاب وفي العودة. الجدول مفصّل أسفل الصفحة." },
]

export const CONDITIONS = [
  { title: "الفترة", text: PERIOD },
  { title: "الأسعار", text: "رباعية 5900 · ثلاثية 6200 · ثنائية 6500 (د.ت للشخص)." },
  { title: "للتأكيد مع المستشار", text: "تفاصيل الخدمات المشمولة، شروط الدفع والإلغاء والتوفر يؤكدها مستشار Easy2Book عند الاتصال." },
]

export const FAQ = [
  { q: "ما هي فترة العمرة؟", a: `${PERIOD}.` },
  { q: "ماذا يشمل السعر؟", a: `السعر للشخص حسب نوع الغرفة، مع الإقامة في فندق ${MAKKAH_HOTEL} بمكة وفندق ${MEDINA_HOTEL} بالمدينة. بقية التفاصيل يؤكدها المستشار عند الاتصال.` },
  // pas de formulaire sur cette page (décision du propriétaire, 08/12/2026) : FAQ « processus » adaptée au contact direct WhatsApp
  { q: "كيف يمكنني الحجز؟", a: "اضغط على « احجز مكانك الآن » لمراسلتنا مباشرة على واتساب، وسيؤكد لك مستشار Easy2Book التوفر ويتمّ الحجز معك." },
  ...faqFor("omra", "ar", false).filter((x) => !x.q.includes("المقاعد") && !x.a.includes("النموذج")),
]

export const DESIGN: PageDesign = (() => {
  const d = defaultDesign("omra")
  d.colors = { preset: "famille", custom: "#003878" }
  d.hero = "split" // même en-tête et pied de page que /p/omra-ramadan-complet (sans vidéo : aucune vidéo fournie pour cette offre)
  d.cta = { label: "احجز مكانك الآن", whatsapp: true }
  d.form = { ...d.form, email: false, region: true, age: false, destinations: [] }
  d.services = SERVICES
  d.conditions = CONDITIONS
  d.faq = FAQ
  d.deadline = "" // aucune date limite fournie : pas de compte à rebours
  d.blocks = [
    // fiche et photos RÉELLES de l'hôtel de La Mecque, déjà fournies par le propriétaire pour /p/omra-ramadan-complet (16/11/2026)
    block("hot0001", "image_text", `فندق ${MAKKAH_HOTEL} — مكة المكرمة`, {
      text: "يقدّم فندق ميسان الملتزم إقامة مريحة في مكة المكرمة، على بُعد نحو 2,7 كم من المسجد الحرام (مسافة تقريبية) و7 كم من غار حراء.\nالموقع: حي العزيزية، منطقة محبس الجن، شارع الطحان.\nالغرف: 362 غرفة مجهزة بتلفزيونات بشاشة مسطحة وبياضات أسرّة مريحة.\nالخدمات: خدمة الغرف ومكتب استقبال يعمل على مدار 24 ساعة.",
      images: ["/hotel/maysan-facade.jpg"],
    }),
    block("hot0002", "gallery", "صور فندق ميسان الملتزم", { images: ["/hotel/maysan-restaurant.jpg", "/hotel/maysan-restaurant-entree.jpg", "/hotel/maysan-lavabo.jpg", "/hotel/maysan-douche.jpg"] }),
    block("hot0003", "image_text", "فندق منازل الرحمة — المدينة المنورة", {
      text: "فندق اقتصادي في المدينة المنورة، يقع في منطقة المناخة على طريق السلام، على بُعد نحو 3 إلى 12 دقيقة سيرًا على الأقدام من المسجد النبوي.\nالموقع: 2365 طريق السلام، المناخة، المدينة المنورة 42311، قريب من الأسواق والمطاعم والخدمات.",
      images: ["/hotel/manazil-facade.webp"],
    }),
    block("hot0004", "gallery", "صور فندق منازل الرحمة", { images: ["/hotel/manazil-hall.webp", "/hotel/manazil-couloir.webp", "/hotel/manazil-chambre-1.webp", "/hotel/manazil-chambre-2.webp"] }),
    block("vol0001", "text", "برنامج الطيران", {
      text: "الذهاب — 17 فيفري 2027 (المدة الجملية: 9 س و40 د)\n• QR 1400 — تونس قرطاج (TUN) 16:00 ← الدوحة (DOH) 23:15 — بوينغ 789\n• توقف بالدوحة: 1 س و45 د\n• QR 1184 — الدوحة (DOH) 01:00 (18 فيفري) ← جدة (JED) 03:40 — إيرباص 359\n\nالعودة — 15 مارس 2027 (المدة الجملية: 19 س و20 د)\n• QR 1177 — المدينة المنورة (MED) 20:15 ← الدوحة (DOH) 22:20 — إيرباص 320\n• توقف بالدوحة: 11 س و5 د\n• QR 1399 — الدوحة (DOH) 09:25 (16 مارس) ← تونس قرطاج (TUN) 13:35 — بوينغ 789\n\nالخطوط الجوية القطرية، الدرجة السياحية. الجدول حسب مواعيد شركة الطيران ويؤكده مستشار Easy2Book عند الحجز.",
    }),
  ]
  d.sections = [
    { key: "services", visible: true },
    { key: "offers", visible: true },
    { key: "conditions", visible: true },
    { key: "block:hot0001", visible: true },
    { key: "block:hot0002", visible: true },
    { key: "block:hot0003", visible: true },
    { key: "block:hot0004", visible: true },
    { key: "block:vol0001", visible: true },
    { key: "inclusions", visible: false },
    { key: "testimonials", visible: false },
    { key: "faq", visible: true },
    // formulaire de réservation MASQUÉ (et donc le bloc d'avis, affiché avec lui) : contact direct WhatsApp, décision du propriétaire du 08/12/2026
    { key: "form", visible: false },
  ]
  return d
})()
