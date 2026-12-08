// Contenu de la page « عمرة العشر الأواخر » (/omra-10-derniers-jours). Source UNIQUE : l'offre fournie par le propriétaire le 08/12/2026 :
// 20 Ramadan → 5 Chawwal, du 27/02/2027 au 15/03/2027 ; hôtel Maysan Al Iltizam (La Mecque) ; hôtel Manazil Al Rahma (Médine) ;
// prix par personne : quadruple 6700, triple 7200, double 8000.
// HYPOTHÈSES À CONFIRMER par le propriétaire : devise TND (celle de toutes les pages Omra du site ; non précisée dans l'offre) ; 16 nuits = calcul
// d'après les deux dates. NON écrits car non fournis : vols, visa, transport, répartition des nuits Mecque/Médine, acompte, réductions, annulation,
// places restantes, échéance, vidéo, avis. La fiche et les photos de Maysan Al Iltizam sont celles fournies par le propriétaire pour
// /p/omra-ramadan-complet (même hôtel) ; aucune information n'a été fournie sur Manazil Al Rahma au-delà de son nom.
// Contact DIRECT (décision du propriétaire, 08/12/2026) : pas de formulaire ni d'avis sur cette page ; « احجز مكانك الآن » ouvre WhatsApp.
import { defaultDesign, type DesignBlock, type PageDesign } from "@/lib/page-builder/design"
import type { Category, PublicOffer } from "@/lib/server/catalog"

export const SLUG = "omra-10-derniers-jours"
export const DEPARTURE = "2027-02-27"
export const RETURN = "2027-03-15"
export const NIGHTS = 16

export const CATEGORY: Category = {
  id: "static-omra-10-derniers-jours",
  slug: SLUG,
  name: "عمرة العشر الأواخر",
  product: "omra",
  lang: "ar",
  headline: "عمرة العشر الأواخر من رمضان في مكة المكرمة والمدينة المنورة",
  description: "عمرة العشر الأواخر مع Easy2Book: من 20 رمضان إلى 5 شوال، أي من 27 فيفري إلى 15 مارس 2027. الإقامة بمكة المكرمة في فندق ميسان الملتزم، وبالمدينة المنورة في فندق منازل الرحمة. الأسعار للشخص الواحد حسب نوع الغرفة، ويؤكد لك المستشار تفاصيل البرنامج على واتساب.",
  banner_desktop: null,
  banner_mobile: null,
  seo_title: "عمرة العشر الأواخر من رمضان 2027 — Easy2Book 🕋",
  seo_description: "من 20 رمضان إلى 5 شوال (27 فيفري – 15 مارس 2027). فندق ميسان الملتزم بمكة وفندق منازل الرحمة بالمدينة. احجز على واتساب 98 140 514.",
  visible: true,
  position: 0,
  updated_at: "2026-12-08T00:00:00.000Z",
}

const FEATURES = ["من 20 رمضان إلى 5 شوال", "الإقامة بمكة المكرمة: فندق ميسان الملتزم", "الإقامة بالمدينة المنورة: فندق منازل الرحمة"]
const offer = (id: string, name: string, detail: string, price: number, position: number): PublicOffer => ({
  id: `static-${SLUG}-${id}`, category_id: CATEGORY.id, product: "omra", name, sku: null, tag: null, destination: "مكة المكرمة والمدينة المنورة",
  departure_date: DEPARTURE, nights: NIGHTS, nights_detail: detail, price, price_before: null, seats_total: null, seats_sold: 0,
  features: FEATURES, description: null, image_url: null, visible: true, position,
})
export const OFFERS: PublicOffer[] = [
  offer("quad", "غرفة رباعية", "4 أشخاص في الغرفة", 6700, 0),
  offer("triple", "غرفة ثلاثية", "3 أشخاص في الغرفة", 7200, 1),
  offer("double", "غرفة ثنائية", "شخصان في الغرفة", 8000, 2),
]

const block = (id: string, type: DesignBlock["type"], title: string, over: Partial<DesignBlock> = {}): DesignBlock => ({
  id, type, title, text: "", items: [], images: [], cta: "form", ctaLabel: "", video: "", ...over,
})

export const SERVICES = [
  { title: "العشر الأواخر من رمضان", text: "من 20 رمضان إلى 5 شوال، أي من 27 فيفري إلى 15 مارس 2027." },
  { title: "فندق ميسان الملتزم بمكة", text: "الموقع: مكة المكرمة، حي العزيزية، منطقة محبس الجن، شارع الطحان. المسافة إلى المسجد الحرام: حوالي 2,7 كم (مسافة تقريبية).\nالإقامة بمكة المكرمة: من 20 رمضان إلى العيد." },
  { title: "فندق منازل الرحمة بالمدينة المنورة", text: "فندق اقتصادي في المدينة المنورة، يقع في منطقة المناخة على طريق السلام، على بُعد نحو 3 إلى 12 دقيقة سيرًا على الأقدام من المسجد النبوي.\nالموقع: 2365 طريق السلام، المناخة، المدينة المنورة 42311، قريب من الأسواق والمطاعم والخدمات.\nالإقامة بالمدينة المنورة: من يوم العيد إلى يوم سفر العودة." },
  { title: "الطيران", text: "تونس – جدة، ثم المدينة المنورة – تونس، على متن الخطوط القطرية، مع توقف بالدوحة في الذهاب وفي العودة. الجدول مفصّل أسفل الصفحة." },
]

export const CONDITIONS = [
  { title: "موعد الرحلة", text: "من 27 فيفري 2027 إلى 15 مارس 2027 (من 20 رمضان إلى 5 شوال)." },
  { title: "الأسعار", text: "السعر للشخص الواحد حسب نوع الغرفة: رباعية، ثلاثية أو ثنائية." },
  { title: "تفاصيل للتأكيد", text: "الطيران، التأشيرة، التنقلات، شروط الدفع والإلغاء: يؤكدها لك المستشار على واتساب قبل الحجز." },
]

// FAQ propre à la page : la FAQ générique parle du formulaire, absent ici
export const FAQ = [
  { q: "كيف يمكنني الحجز؟", a: "اضغط على «احجز مكانك الآن» لتراسلنا مباشرة على واتساب، أو اتصل بنا على 98 140 514. يؤكد لك المستشار التوفر ويُتمّ معك الحجز." },
  { q: "هل الأسعار المعروضة نهائية؟", a: "الأسعار للشخص الواحد حسب نوع الغرفة، ويؤكدها المستشار حسب عدد المسافرين." },
  { q: "ماذا يشمل السعر؟", a: "الإقامة بفندق ميسان الملتزم بمكة المكرمة وفندق منازل الرحمة بالمدينة المنورة. بقية التفاصيل (الطيران، التأشيرة، التنقلات) يؤكدها لك المستشار." },
]

export const DESIGN: PageDesign = (() => {
  const d = defaultDesign("omra")
  d.colors = { preset: "famille", custom: "#003878" }
  d.hero = "split"
  // le bouton « احجز مكانك الآن » ouvre déjà WhatsApp (contact direct) : pas de second bouton WhatsApp identique dans l'en-tête
  d.cta = { label: "احجز مكانك الآن", whatsapp: false }
  d.services = SERVICES
  d.conditions = CONDITIONS
  d.faq = FAQ
  d.testimonials = []
  d.deadline = ""
  d.blocks = [
    block("hot0001", "image_text", "فندق ميسان الملتزم — مكة المكرمة", {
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
      text: "الذهاب — 27 فيفري 2027 (المدة الجملية: 16 س و5 د)\n• QR 1400 — تونس قرطاج (TUN) 16:00 ← الدوحة (DOH) 23:15 — بوينغ 789\n• توقف بالدوحة: 8 س و10 د\n• QR 1190 — الدوحة (DOH) 07:25 (28 فيفري) ← جدة (JED) 10:05 — بوينغ 77W\n\nالعودة — 15 مارس 2027 (المدة الجملية: 19 س و20 د)\n• QR 1177 — المدينة المنورة (MED) 20:15 ← الدوحة (DOH) 22:20 — إيرباص 320\n• توقف بالدوحة: 11 س و5 د\n• QR 1399 — الدوحة (DOH) 09:25 (16 مارس) ← تونس قرطاج (TUN) 13:35 — بوينغ 789\n\nالخطوط الجوية القطرية، الدرجة السياحية. الجدول حسب مواعيد شركة الطيران ويؤكده مستشار Easy2Book عند الحجز.",
    }),
  ]
  d.sections = [
    { key: "intro", visible: true },
    { key: "services", visible: true },
    { key: "block:hot0001", visible: true },
    { key: "block:hot0002", visible: true },
    { key: "block:hot0003", visible: true },
    { key: "block:hot0004", visible: true },
    { key: "block:vol0001", visible: true },
    { key: "offers", visible: true },
    { key: "conditions", visible: true },
    { key: "faq", visible: true },
  ]
  return d
})()
