// Contenu de la page « عمرة العشر الأواخر » (/omra-10-derniers-jours). Source : l'offre fournie par le propriétaire le 08/12/2026
// (20 Ramadan → 5 Chawwal, 27/02 → 15/03/2027 ; Maysan Al Moltazem à La Mecque ; Manazil Al Rahma à Médine ; prix par personne : quadruple 6700,
// triple 7200, double 8000 ; programme aérien Qatar Airways). Parcours de vente et blocs communs : app/omra-offres/shared.ts.
//
// CORRECTION : les cartes de prix affichaient « 16 ليلة » (nombre de jours entre les deux dates de Tunis), qui ne correspond ni aux « dix dernières
// nuits » du titre ni aux nuits réelles en Arabie saoudite. Le nombre de nuits n'est plus affiché sur les cartes ; la page donne les dates du voyage,
// les dates confirmées par le programme aérien et marque NON CONFIRMÉS les dates d'entrée / sortie des hôtels et les nuits par hôtel
// (le jour de l'Aïd dépend de l'observation du croissant). Aucun nombre de nuits n'est déduit. HYPOTHÈSE à confirmer : devise = TND, comme les autres pages Omra du site.
import { type PageDesign } from "@/lib/page-builder/design"
import type { Category, PublicOffer } from "@/lib/server/catalog"
import { PHONE_LTR, categoryOf, designOf, faqFor, offersOf, type OfferPageConfig } from "@/app/omra-offres/shared"

export const SLUG = "omra-10-derniers-jours"
export const DEPARTURE = "2027-02-27"
export const RETURN = "2027-03-15"

export const CONFIG: OfferPageConfig = {
  slug: SLUG,
  name: "عمرة العشر الأواخر",
  headline: "عِش العشر الأواخر من رمضان بين مكة المكرمة والمدينة المنورة",
  description: "من 20 رمضان إلى 5 شوال (27 فيفري – 15 مارس 2027): مكة المكرمة في فندق ميسان الملتزم، ثم المدينة المنورة في فندق منازل الرحمة. السعر للشخص حسب نوع الغرفة. اطلب السعر والتوفر على واتساب أو الهاتف: " + PHONE_LTR + ".",
  seoTitle: "عمرة العشر الأواخر من رمضان 2027 — من 6 700 د.ت | Easy2Book 🕋",
  seoDescription: "عمرة العشر الأواخر من 20 رمضان إلى 5 شوال (27 فيفري – 15 مارس 2027): فندق ميسان الملتزم بمكة، فندق منازل الرحمة بالمدينة، برنامج الطيران بالتفصيل. ابتداءً من 6 700 د.ت للشخص. واتساب 98 140 514.",
  departure: DEPARTURE,
  hijri: "من 20 رمضان إلى 5 شوال",
  gregorian: "27 فيفري إلى 15 مارس 2027",
  makkahStay: "الإقامة بمكة المكرمة: من 20 رمضان إلى العيد",
  prices: { quad: 6700, triple: 7200, double: 8000 },
  waMessage: "السلام عليكم، أريد الاستفسار عن عمرة العشر الأواخر من رمضان 2027. أرجو إرسال تفاصيل الأسعار والغرف والتوفر.",
  waPeriod: "من 20 رمضان إلى 5 شوال (27 فيفري – 15 مارس 2027)",
  outbound: {
    date: "27 فيفري 2027",
    total: "16 س و5 د",
    layover: "8 س و10 د",
    legs: [
      { flight: "QR 1400", from: "تونس قرطاج (TUN)", fromTime: "16:00", to: "الدوحة (DOH)", toTime: "23:15" },
      { flight: "QR 1190", from: "الدوحة (DOH)", fromTime: "07:25 (28 فيفري)", to: "جدة (JED)", toTime: "10:05" },
    ],
    arrival: "28 فيفري 2027، 10:05 بمطار الملك عبد العزيز بجدة (JED)",
  },
}

export const CATEGORY: Category = categoryOf(CONFIG)
export const OFFERS: PublicOffer[] = offersOf(CONFIG)
export const FAQ = faqFor(CONFIG)
export const DESIGN: PageDesign = designOf(CONFIG)
export const EXTRAS = { waMessage: CONFIG.waMessage, waPeriod: CONFIG.waPeriod, reserveLabel: "اطلب السعر والتوفر", servicesTitle: "لمحة عن الرحلة" }
