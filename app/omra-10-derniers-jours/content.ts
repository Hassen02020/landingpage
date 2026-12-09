// Contenu de la page « عمرة العشر الأواخر » (/omra-10-derniers-jours). Source : l'offre fournie par le propriétaire le 08/12/2026
// (20 Ramadan → 5 Chawwal, 28/02 → 15/03/2027 (début du séjour corrigé le 09/12/2026 : 28 février) ; Maysan Al Moltazem à La Mecque ; Manazil Al Rahma à Médine ; prix par personne : quadruple 6700,
// triple 7200, double 8000 ; programme aérien Qatar Airways). Parcours de vente et blocs communs : app/omra-offres/shared.ts.
//
// CORRECTION : les cartes de prix affichaient « 16 ليلة » (nombre de jours entre les deux dates de Tunis), qui ne correspond ni aux « dix dernières
// nuits » du titre ni aux nuits réelles en Arabie saoudite. Le nombre de nuits n'est plus affiché sur les cartes ; la page donne les dates du voyage,
// les dates confirmées par le programme aérien et marque NON CONFIRMÉS les dates d'entrée / sortie des hôtels et les nuits par hôtel
// (le jour de l'Aïd dépend de l'observation du croissant). Aucun nombre de nuits n'est déduit. Devise : TND par personne, confirmée par le propriétaire (message du 08/12/2026).
import { type PageDesign } from "@/lib/page-builder/design"
import type { Category, PublicOffer } from "@/lib/server/catalog"
import { PHONE_LTR, categoryOf, designOf, faqFor, offersOf, type OfferPageConfig } from "@/app/omra-offres/shared"

export const SLUG = "omra-10-derniers-jours"
export const DEPARTURE = "2027-02-28"
export const RETURN = "2027-03-15"

export const CONFIG: OfferPageConfig = {
  slug: SLUG,
  name: "عمرة العشر الأواخر",
  headline: "عِش العشر الأواخر من رمضان بين مكة المكرمة والمدينة المنورة",
  description: "من 20 رمضان إلى 5 شوال (28 فيفري – 15 مارس 2027): مكة المكرمة في فندق ميسان الملتزم، ثم المدينة المنورة في فندق منازل الرحمة. السعر للشخص حسب نوع الغرفة. اطلب السعر والتوفر على واتساب أو الهاتف: " + PHONE_LTR + ".",
  seoTitle: "عمرة العشر الأواخر من رمضان 2027 — من 6 700 د.ت | Easy2Book 🕋",
  seoDescription: "عمرة العشر الأواخر من 28 فيفري إلى 15 مارس 2027: فندق ميسان الملتزم بمكة ومنازل الرحمة بالمدينة. من 6 700 د.ت للشخص. واتساب 98 140 514.",
  departure: DEPARTURE,
  hijri: "من 20 رمضان إلى 5 شوال",
  gregorian: "28 فيفري إلى 15 مارس 2027",
  makkahStay: "الإقامة بمكة المكرمة: من 20 رمضان إلى العيد",
  prices: { quad: 6700, triple: 7200, double: 8000 },
  waMessage: "السلام عليكم، أريد الاستفسار عن عمرة العشر الأواخر من رمضان 2027. أرجو إرسال تفاصيل الأسعار والغرف والتوفر.",
  waPeriod: "من 20 رمضان إلى 5 شوال (28 فيفري – 15 مارس 2027)",
  // Programme aérien confirmé par le propriétaire (capture du 09/12/2026) : départ dimanche 28 février 2027, trois options d'arrivée.
  outbound: {
    date: "28 فيفري 2027",
    flight: "QR 1400",
    depTime: "16:00",
    arrivalDate: "1 مارس 2027",
    options: [
      { arrival: "03:40", total: "9 س و40 د" },
      { arrival: "09:10", total: "15 س و10 د" },
      { arrival: "10:05", total: "16 س و5 د" },
    ],
  },
}

export const CATEGORY: Category = categoryOf(CONFIG)
export const OFFERS: PublicOffer[] = offersOf(CONFIG)
export const FAQ = faqFor(CONFIG)
export const DESIGN: PageDesign = designOf(CONFIG)
export const EXTRAS = { waMessage: CONFIG.waMessage, waPeriod: CONFIG.waPeriod, reserveLabel: "اطلب السعر والتوفر", servicesTitle: "لمحة عن الرحلة" }
