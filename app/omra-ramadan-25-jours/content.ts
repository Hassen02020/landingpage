// Contenu de la page « عمرة 25 يوم » (/omra-ramadan-25-jours). Source : le message du propriétaire du 08/12/2026 (départ 17/02/2027, retour 15/03/2027,
// 10 Ramadan → 5 Chawwal 1448 ; Maysan Al Moltazem à La Mecque ; Manazil Al Rahma à Médine ; prix par personne : quadruple 5900, triple 6200,
// double 6500 ; programme aérien Qatar Airways ; séjour à La Mecque du 10 Ramadan à l'Aïd). Parcours de vente et blocs communs : app/omra-offres/shared.ts.
//
// Les « 25 jours » : dates confirmées par le programme aérien (départ de Tunis 17/02, arrivée à Djeddah 18/02, départ de Médine 15/03) ; dates d'entrée / sortie
// des hôtels et nuits par hôtel NON CONFIRMÉES (le jour de l'Aïd dépend de l'observation du croissant). Aucun nombre de nuits n'est déduit.
// HYPOTHÈSE à confirmer : devise = TND, comme les autres pages Omra du site.
import { type PageDesign } from "@/lib/page-builder/design"
import type { Category, PublicOffer } from "@/lib/server/catalog"
import { PHONE_LTR, categoryOf, designOf, faqFor, offersOf, type OfferPageConfig } from "@/app/omra-offres/shared"

export const SLUG = "omra-ramadan-25-jours"
export const START = "2027-02-17"
export const END = "2027-03-15"
export const MAKKAH_HOTEL = "ميسان الملتزم"
export const MEDINA_HOTEL = "منازل الرحمة"
/** prix par personne fournis par le propriétaire (devise : hypothèse TND, voir en-tête) */
export const PRICES = { quadruple: 5900, triple: 6200, double: 6500 } as const

export const CONFIG: OfferPageConfig = {
  slug: SLUG,
  name: "عمرة 25 يوم",
  headline: "عمرة 25 يوم: رمضان وبداية شوال بين مكة المكرمة والمدينة المنورة",
  description: "من 10 رمضان إلى 5 شوال 1448 هـ (17 فيفري – 15 مارس 2027): مكة المكرمة في فندق ميسان الملتزم، ثم المدينة المنورة في فندق منازل الرحمة. السعر للشخص حسب نوع الغرفة. اطلب السعر والتوفر على واتساب أو الهاتف: " + PHONE_LTR + ".",
  seoTitle: "عمرة 25 يوم في رمضان وبداية شوال 2027 — من 5 900 د.ت | Easy2Book 🕋",
  seoDescription: "عمرة 25 يوم من 10 رمضان إلى 5 شوال (17 فيفري – 15 مارس 2027): فندق ميسان الملتزم بمكة، فندق منازل الرحمة بالمدينة، برنامج الطيران بالتفصيل. ابتداءً من 5 900 د.ت للشخص. واتساب 98 140 514.",
  departure: START,
  hijri: "من 10 رمضان إلى 5 شوال 1448 هـ",
  gregorian: "17 فيفري إلى 15 مارس 2027",
  makkahStay: "الإقامة بمكة المكرمة: من 10 رمضان إلى العيد",
  prices: { quad: PRICES.quadruple, triple: PRICES.triple, double: PRICES.double },
  waMessage: "السلام عليكم، أريد الاستفسار عن عمرة رمضان 25 يوم 2027. أرجو إرسال تفاصيل البرنامج والأسعار والغرف والتوفر.",
  waPeriod: "من 10 رمضان إلى 5 شوال (17 فيفري – 15 مارس 2027)",
  outbound: {
    date: "17 فيفري 2027",
    total: "9 س و40 د",
    layover: "1 س و45 د",
    legs: [
      { flight: "QR 1400", from: "تونس قرطاج (TUN)", fromTime: "16:00", to: "الدوحة (DOH)", toTime: "23:15" },
      { flight: "QR 1184", from: "الدوحة (DOH)", fromTime: "01:00 (18 فيفري)", to: "جدة (JED)", toTime: "03:40" },
    ],
    arrival: "18 فيفري 2027، 03:40 بمطار الملك عبد العزيز بجدة (JED)",
  },
}

export const CATEGORY: Category = categoryOf(CONFIG)
export const OFFERS: PublicOffer[] = offersOf(CONFIG)
export const FAQ = faqFor(CONFIG)
export const DESIGN: PageDesign = designOf(CONFIG)
export const EXTRAS = { waMessage: CONFIG.waMessage, waPeriod: CONFIG.waPeriod, reserveLabel: "اطلب السعر والتوفر", servicesTitle: "لمحة عن الرحلة" }
