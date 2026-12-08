// Briques COMMUNES aux deux pages d'offre Omra 2027 (/omra-10-derniers-jours et /omra-ramadan-25-jours) : parcours de vente, blocs, FAQ.
// Sources : messages du propriétaire du 08/12/2026 (dates, hôtels, prix, programme aérien, fiche de l'hôtel de Médine) et brochure existante de l'hôtel de La Mecque.
//
// RÈGLES : aucune prestation, aucun prix, aucune disponibilité, aucune garantie inventés. Ce qui n'est pas confirmé est écrit « à confirmer »,
// jamais masqué. Le jour de l'Aïd n'est pas calculé (il dépend de l'observation du croissant) : la répartition des nuits entre La Mecque et
// Médine est donc « à confirmer ». Types d'avions retirés tant qu'ils ne sont pas confirmés.
import { defaultDesign, type DesignBlock, type PageDesign } from "@/lib/page-builder/design"
import type { Category, PublicOffer } from "@/lib/server/catalog"

export interface FlightLeg { flight: string; from: string; fromTime: string; to: string; toTime: string; note?: string }
export interface OfferPageConfig {
  slug: string
  name: string
  headline: string
  description: string
  seoTitle: string
  seoDescription: string
  /** dates de vol (AAAA-MM-JJ) : départ de Tunis */
  departure: string
  /** libellés affichés */
  hijri: string
  gregorian: string
  makkahStay: string
  prices: { quad: number; triple: number; double: number }
  waMessage: string
  waPeriod: string
  outbound: { date: string; total: string; layover: string; legs: [FlightLeg, FlightLeg]; arrival: string }
}

export const RETURN_TRIP = {
  date: "15 مارس 2027",
  total: "19 س و20 د",
  layover: "11 س و5 د",
  legs: [
    { flight: "QR 1177", from: "المدينة المنورة (MED)", fromTime: "20:15", to: "الدوحة (DOH)", toTime: "22:20" },
    { flight: "QR 1399", from: "الدوحة (DOH)", fromTime: "09:25 (16 مارس)", to: "تونس قرطاج (TUN)", toTime: "13:35" },
  ] as [FlightLeg, FlightLeg],
}

export const block = (id: string, type: DesignBlock["type"], title: string, over: Partial<DesignBlock> = {}): DesignBlock => ({
  id, type, title, text: "", items: [], images: [], cta: "form", ctaLabel: "", video: "", ...over,
})

const legItem = (l: FlightLeg) => ({ title: `${l.flight} · ${l.from} إلى ${l.to}`, text: `المغادرة ${l.fromTime} · الوصول ${l.toTime}` })

/** Une direction du programme aérien sous forme d'étapes lisibles sur mobile : vol, escale, vol. */
export const flightSteps = (legs: [FlightLeg, FlightLeg], layover: string) => [
  legItem(legs[0]),
  { title: "توقف بالدوحة", text: layover },
  legItem(legs[1]),
]

export const FLIGHT_NOTE = "الأوقات خاضعة للتأكيد النهائي من شركة الطيران ومن التذاكر."
export const FLIGHT_CARRIER = "الخطوط الجوية القطرية، الدرجة السياحية."

export const stagesSteps = (c: OfferPageConfig) => [
  { title: "الانطلاق من تونس", text: `${c.outbound.date}، ${c.outbound.legs[0].fromTime} من مطار تونس قرطاج (TUN)، مع توقف بالدوحة.` },
  { title: "الوصول إلى جدة", text: `${c.outbound.arrival}.` },
  { title: "الإقامة بمكة المكرمة", text: `فندق ميسان الملتزم. ${c.makkahStay.replace("الإقامة بمكة المكرمة: ", "")}.` },
  { title: "الانتقال إلى المدينة المنورة", text: "يوم العيد، ويُحدَّد حسب رؤية هلال شوال. ترتيبات التنقل: غير مؤكدة بعد، يؤكدها المستشار." },
  { title: "الإقامة بالمدينة المنورة", text: "فندق منازل الرحمة. من يوم العيد إلى يوم سفر العودة." },
  { title: "العودة إلى تونس", text: `${RETURN_TRIP.date}، 20:15 من المدينة المنورة (MED) مع توقف بالدوحة، والوصول إلى تونس قرطاج يوم 16 مارس 13:35.` },
]

/** numéro isolé en écriture gauche→droite : sans cela, dans un texte arabe, « 98 140 514 » s'affiche « 514 140 98 » */
export const PHONE_LTR = "\u206698 140 514\u2069"

export const NOT_CONFIRMED = "غير مؤكد"

/** Dates d'après le programme aérien (fourni par le propriétaire) ; tout ce qui concerne les hôtels est NON CONFIRMÉ. AUCUN nombre de nuits n'est déduit. */
export const datesText = (c: OfferPageConfig) =>
  [
    `مؤكد حسب برنامج الطيران:`,
    `• المغادرة من تونس: ${c.outbound.date}، ${c.outbound.legs[0].fromTime}`,
    `• الوصول إلى جدة: ${c.outbound.arrival.split(" بمطار")[0]}`,
    `• المغادرة من المدينة المنورة: ${RETURN_TRIP.date}، 20:15`,
    `• الوصول إلى تونس: 16 مارس 2027، 13:35`,
    "",
    `${NOT_CONFIRMED} بعد (يؤكدها المستشار قبل الحجز):`,
    "• تاريخ الدخول إلى فندق مكة وتاريخ الخروج منه",
    "• تاريخ الدخول إلى فندق المدينة وتاريخ الخروج منه",
    "• عدد الليالي في كل فندق (يوم العيد يُحدَّد حسب رؤية الهلال)",
  ].join("\n")

export const MAKKAH_TEXT =
  "يقدّم فندق ميسان الملتزم إقامة مريحة في مكة المكرمة، على بُعد نحو 2,7 كم من المسجد الحرام (مسافة تقريبية) و7 كم من غار حراء.\nالموقع: حي العزيزية، منطقة محبس الجن، شارع الطحان.\nالغرف: 362 غرفة مجهزة بتلفزيونات بشاشة مسطحة وبياضات أسرّة مريحة.\nالخدمات: خدمة الغرف ومكتب استقبال يعمل على مدار 24 ساعة."
export const MEDINA_TEXT =
  "فندق اقتصادي في المدينة المنورة، يقع في منطقة المناخة على طريق السلام، على بُعد نحو 3 إلى 12 دقيقة سيرًا على الأقدام من المسجد النبوي.\nالموقع: 2365 طريق السلام، المناخة، المدينة المنورة 42311، قريب من الأسواق والمطاعم والخدمات."

export const strengths = (c: OfferPageConfig) => [
  { title: "التواريخ", text: `${c.hijri} (${c.gregorian}).` },
  { title: "مكة المكرمة", text: "فندق ميسان الملتزم، حي العزيزية، على بُعد حوالي 2,7 كم من المسجد الحرام (مسافة تقريبية)." },
  { title: "المدينة المنورة", text: "فندق منازل الرحمة، منطقة المناخة، على بُعد 3 إلى 12 دقيقة سيرًا من المسجد النبوي (تقريبي)." },
  { title: "مستشار Easy2Book", text: "يجاوبك على واتساب ويؤكد لك التوفر والتفاصيل قبل الحجز." },
]

export const TO_CONFIRM = [
  "شمول تذاكر الطيران في السعر",
  "التأشيرة",
  "التنقلات والتحويلات (بين المطار والفنادق وبين المدينتين)",
  "الوجبات",
  "التأمين",
  "المرافقة",
  "عدد الليالي في مكة وفي المدينة",
  "شروط الدفع",
  "شروط الإلغاء",
  "التوفر",
]

export const REASSURANCE = [
  { title: "مركز حجز Easy2Book", text: "نرد عليك على واتساب وعلى الهاتف: " + PHONE_LTR + "." },
  { title: "اسأل قبل ما تحجز", text: "تقدر تطرح أسئلتك على واتساب أو الهاتف دون أي التزام." },
  { title: "تأكيد العرض", text: "المستشار يؤكد لك التوفر والتفاصيل قبل تأكيد الحجز." },
  { title: "كيف تطلب حجزك؟", text: "1) تراسلنا على واتساب. 2) يؤكد لك المستشار التوفر والتفاصيل. 3) يتمّ الحجز معك." },
]

export const faqFor = (c: OfferPageConfig, extra: { q: string; a: string }[] = []) => [
  { q: "ما هي التواريخ بالضبط؟", a: `${c.hijri}، أي من ${c.gregorian}. الطيران من تونس يوم ${c.outbound.date.replace(" 2027", "")} والعودة يوم ${RETURN_TRIP.date.replace(" 2027", "")}.` },
  { q: "كم السعر حسب نوع الغرفة؟", a: `للشخص الواحد: غرفة رباعية ${fmt(c.prices.quad)} د.ت، غرفة ثلاثية ${fmt(c.prices.triple)} د.ت، غرفة ثنائية ${fmt(c.prices.double)} د.ت. يؤكد المستشار السعر والتوفر حسب عدد المسافرين.` },
  { q: "في أي فنادق سأقيم بمكة المكرمة وبالمدينة المنورة؟", a: "بمكة المكرمة: فندق ميسان الملتزم، في حي العزيزية، على بُعد حوالي 2,7 كم من المسجد الحرام (مسافة تقريبية). بالمدينة المنورة: فندق منازل الرحمة، في منطقة المناخة على طريق السلام، على بُعد 3 إلى 12 دقيقة سيرًا من المسجد النبوي." },
  { q: "كم ليلة في كل مدينة؟", a: `الإقامة بمكة ${c.makkahStay.replace("الإقامة بمكة المكرمة: ", "")}، ثم المدينة المنورة من يوم العيد إلى يوم سفر العودة. العدد الدقيق للّيالي في كل مدينة يؤكده المستشار، لأن يوم العيد يُحدَّد حسب رؤية الهلال.` },
  { q: "ما هي الرحلات الجوية المبرمجة؟", a: "على متن الخطوط القطرية، الدرجة السياحية: تونس ← الدوحة ← جدة في الذهاب، والمدينة المنورة ← الدوحة ← تونس في العودة. الجدول مفصّل في الصفحة وتخضع الأوقات للتأكيد النهائي من شركة الطيران ومن التذاكر." },
  { q: "ماذا يشمل السعر؟", a: "الإقامة في فندق ميسان الملتزم بمكة المكرمة وفي فندق منازل الرحمة بالمدينة المنورة. شمول تذاكر الطيران والتأشيرة والتنقلات والوجبات والتأمين والمرافقة يؤكده المستشار قبل الحجز." },
  { q: "كيف أؤكد الحجز، وما هي شروط الدفع والإلغاء؟", a: "اضغط على «تحدث مع مستشار على واتساب» أو اتصل بنا على " + PHONE_LTR + ". يؤكد لك المستشار التوفر والتفاصيل، ثم يتمّ الحجز معك. شروط الدفع والإلغاء لم تُنشر بعد في هذه الصفحة، ويؤكدها لك المستشار قبل الحجز." },
  { q: "كيف أتواصل مع Easy2Book؟", a: "على واتساب أو الهاتف: " + PHONE_LTR + "، ويمكنك طرح أسئلتك قبل الحجز دون أي التزام." },
  ...extra,
]

const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")

export const categoryOf = (c: OfferPageConfig): Category => ({
  id: `static-${c.slug}`, slug: c.slug, name: c.name, product: "omra", lang: "ar", headline: c.headline, description: c.description,
  banner_desktop: null, banner_mobile: null, seo_title: c.seoTitle, seo_description: c.seoDescription, visible: true, position: 0,
  updated_at: "2026-12-08T00:00:00.000Z",
})

/** Cartes de prix : SANS nombre de nuits (le total « 16 / 25 nuits » n'est pas la répartition réelle ; voir stayNote). */
export const offersOf = (c: OfferPageConfig): PublicOffer[] => {
  const features = [c.hijri, `الطيران: ${c.outbound.date.replace(" 2027", "")} ← ${RETURN_TRIP.date.replace(" 2027", "")}`, "مكة المكرمة: فندق ميسان الملتزم", "المدينة المنورة: فندق منازل الرحمة", "عدد الليالي: غير مؤكد بعد (يؤكده المستشار)"]
  const mk = (id: string, name: string, detail: string, price: number, position: number): PublicOffer => ({
    id: `static-${c.slug}-${id}`, category_id: `static-${c.slug}`, product: "omra", name, sku: null, tag: null, destination: "مكة المكرمة والمدينة المنورة",
    departure_date: c.departure, nights: null, nights_detail: null, price, price_before: null, seats_total: null, seats_sold: 0,
    features: [...features, detail], description: null, image_url: null, visible: true, position,
  })
  return [mk("quad", "غرفة رباعية", "4 أشخاص في الغرفة", c.prices.quad, 0), mk("triple", "غرفة ثلاثية", "3 أشخاص في الغرفة", c.prices.triple, 1), mk("double", "غرفة ثنائية", "شخصان في الغرفة", c.prices.double, 2)]
}

export const HERO_IMAGE = { src: "/omra-hero.jpg", alt: "عائلات معتمرة مع Easy2Book في ساحة المسجد الحرام" }

export function designOf(c: OfferPageConfig): PageDesign {
  const d = defaultDesign("omra")
  d.colors = { preset: "famille", custom: "#003878" }
  d.hero = "split"
  d.cta = { label: "اطلب السعر والتوفر", whatsapp: true }
  d.price = { prefix: true, showBefore: false }
  d.services = strengths(c)
  d.faq = faqFor(c)
  d.testimonials = []
  d.deadline = ""
  d.blocks = [
    block("etapes0001", "steps", "برنامج الرحلة", { items: stagesSteps(c) }),
    block("dates0001", "text", "التواريخ: ما هو مؤكد وما هو غير مؤكد", { text: datesText(c) }),
    block("mecque0001", "image_text", "فندق ميسان الملتزم — مكة المكرمة", { text: MAKKAH_TEXT, images: ["/hotel/maysan-facade.jpg"] }),
    block("mecque0002", "gallery", "صور فندق ميسان الملتزم", { images: ["/hotel/maysan-restaurant.jpg", "/hotel/maysan-restaurant-entree.jpg", "/hotel/maysan-lavabo.jpg", "/hotel/maysan-douche.jpg"] }),
    block("medine0001", "image_text", "فندق منازل الرحمة — المدينة المنورة", { text: MEDINA_TEXT, images: ["/hotel/manazil-facade.webp"] }),
    block("medine0002", "gallery", "صور فندق منازل الرحمة", { images: ["/hotel/manazil-hall.webp", "/hotel/manazil-couloir.webp", "/hotel/manazil-chambre-1.webp", "/hotel/manazil-chambre-2.webp"] }),
    block("cta0002", "cta", "هل أعجبك البرنامج؟", { text: "اطلب السعر والتوفر حسب نوع الغرفة مباشرة على واتساب.", cta: "whatsapp", ctaLabel: "اطلب السعر والتوفر على واتساب" }),
    block("vol0001", "steps", `برنامج الطيران — الذهاب: ${c.outbound.date} (المدة الجملية ${c.outbound.total})`, { items: flightSteps(c.outbound.legs, c.outbound.layover) }),
    block("vol0003", "steps", `برنامج الطيران — العودة: ${RETURN_TRIP.date} (المدة الجملية ${RETURN_TRIP.total})`, { items: flightSteps(RETURN_TRIP.legs, RETURN_TRIP.layover) }),
    block("vol0002", "notice", FLIGHT_CARRIER, { text: FLIGHT_NOTE }),
    block("inclus0001", "benefits", "مشمول في السعر", { items: [
      { title: "الإقامة بمكة المكرمة", text: "فندق ميسان الملتزم، للشخص الواحد حسب نوع الغرفة." },
      { title: "الإقامة بالمدينة المنورة", text: "فندق منازل الرحمة، للشخص الواحد حسب نوع الغرفة." },
    ] }),
    block("confirm0001", "text", "يؤكدها المستشار قبل الحجز", { text: TO_CONFIRM.map((x) => `• ${x}`).join("\n") }),
    block("rassur0001", "benefits", "لماذا Easy2Book؟", { items: REASSURANCE }),
    block("cta0001", "cta", "جهّز عمرتك مع Easy2Book", { text: "اسأل عن التوفر والأسعار والتفاصيل مباشرة على واتساب.", cta: "whatsapp", ctaLabel: "تحدث مع مستشار على واتساب" }),
  ]
  d.sections = [
    { key: "services", visible: true },
    { key: "block:etapes0001", visible: true },
    { key: "block:dates0001", visible: true },
    { key: "block:mecque0001", visible: true },
    { key: "block:mecque0002", visible: true },
    { key: "block:medine0001", visible: true },
    { key: "block:medine0002", visible: true },
    { key: "block:cta0002", visible: true },
    { key: "offers", visible: true },
    { key: "block:vol0001", visible: true },
    { key: "block:vol0003", visible: true },
    { key: "block:vol0002", visible: true },
    { key: "block:inclus0001", visible: true },
    { key: "block:confirm0001", visible: true },
    { key: "block:rassur0001", visible: true },
    { key: "faq", visible: true },
    { key: "block:cta0001", visible: true },
  ]
  return d
}
