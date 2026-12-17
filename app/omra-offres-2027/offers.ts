// Page centrale « عروض العمرة 2027 » (/omra-offres-2027) : les cinq cartes.
// RÈGLE : une carte n'affiche que ce qui est déjà publié et confirmé sur la page de l'offre. Prix et dates des offres à code sont LUS dans le contenu de
// ces pages (source unique, aucune copie qui pourrait diverger). Offre « mois complet » : prix lus dans le catalogue de production le 09/12/2026
// (landing_offers : 5900 / 6400 / 6900) ; la mention « par personne » n'y est pas écrite : elle n'est donc PAS affichée sur cette carte.
import { CONFIG as CONFIG_25J } from "@/app/omra-ramadan-25-jours/content"
import { CONFIG as CONFIG_10J } from "@/app/omra-10-derniers-jours/content"

export const HUB_SLUG = "omra-offres-2027"

export interface HubOffer {
  id: string
  name: string
  description: string
  /** route réelle de la page de l'offre ; null = page non disponible (aucun lien) */
  href: string | null
  image: string | null
  imageAlt: string
  /** période / départ confirmé(e), sinon null */
  period: string | null
  /** prix minimum confirmé (TND), sinon null */
  fromPrice: number | null
  /** précision affichée après le prix */
  priceNote: string | null
  badge?: string
}

export const HUB_OFFERS: HubOffer[] = [
  {
    id: "mois-complet",
    name: "عرض شهر كامل بمكة",
    description: "عش شهر رمضان كاملاً بمكة المكرمة، مع الإقامة بفندق ميسان الملتزم ورحلة إلى المدينة المنورة.",
    href: "/p/omra-ramadan-complet",
    image: "/omra-hub/mecque-kaaba.webp",
    imageAlt: "الكعبة المشرفة والمسجد الحرام في مكة المكرمة",
    period: "الانطلاق من تونس يوم 7 فيفري 2027",
    fromPrice: 5900,
    priceNote: "حسب نوع الغرفة",
  },
  {
    id: "25-jours",
    name: "عرض 25 يوم",
    description: "رمضان وبداية شوال بين مكة المكرمة والمدينة المنورة، بفندق ميسان الملتزم بمكة وفندق منازل الرحمة بالمدينة.",
    href: "/omra-ramadan-25-jours",
    image: "/omra-hub/pelerins.webp",
    imageAlt: "معتمرون بلباس الإحرام في المسجد الحرام",
    period: `من ${CONFIG_25J.gregorian}`,
    fromPrice: CONFIG_25J.prices.quad,
    priceNote: "للشخص",
  },
  {
    id: "10-derniers-jours",
    name: "عرض العشر الأواخر",
    description: "عِش العشر الأواخر من رمضان بين مكة المكرمة والمدينة المنورة، بفندق ميسان الملتزم بمكة وفندق منازل الرحمة بالمدينة.",
    href: "/omra-10-derniers-jours",
    image: "/omra-hub/mecque-lever-soleil.webp",
    imageAlt: "شروق الشمس على مكة المكرمة وأبراج المسجد الحرام",
    // seul le départ est affiché : c'est la date confirmée du programme aérien
    period: `الانطلاق من تونس يوم ${CONFIG_10J.outbound.date}`,
    fromPrice: CONFIG_10J.prices.quad,
    priceNote: "للشخص",
  },
  {
    id: "chawwal-normal",
    name: "عرض شوال",
    description: "عمرة شوال لمدة 14 ليلة (10 بمكة + 4 بالمدينة) بفندق المآسة دار الفائزين، مع تأشيرة العمرة والتأمين والطيران.",
    href: "/p/omra-chawwal",
    image: "/omra-hub/chawwal-normal.webp",
    imageAlt: "واجهة فندق المآسة دار الفائزين (ALMASSA DAR ALFAIEZEEN)",
    // départ du 15 mars 2027, 4 800 TND par personne : valeurs publiées sur /p/omra-chawwal et /omra (offre normale, distincte du VIP)
    period: "الانطلاق من تونس يوم 15 مارس 2027",
    fromPrice: 4800,
    priceNote: "للشخص",
  },
  {
    id: "chawwal",
    name: "عرض شوال VIP مع دبي",
    description: "عمرة شوال VIP بين المدينة المنورة ومكة المكرمة مع ليلة في دبي. التواريخ مؤقتة إلى حين التأكيد النهائي من المورد.",
    href: "/p/omra-chawwal-vip",
    image: "/omra-hub/elaf-kinda-vip.webp",
    imageAlt: "واجهة فندق إيلاف كندة بمكة المكرمة (ELAF KINDA HOTEL)",
    // départ du 18 mars 2027 (provisoire) ; prix 5 900 TND par personne, confirmé par le propriétaire (page /p/omra-chawwal-vip, catalogue de production)
    period: "الانطلاق من تونس يوم 18 مارس 2027 (مؤقت)",
    fromPrice: 5900,
    priceNote: "للشخص",
    badge: "VIP",
  },
  {
    id: "sur-mesure",
    name: "عرض حسب الطلب",
    description: "اختر برنامج الطيران وفندقك في مكة والمدينة بنفسك، ويصلك عرض السعر على واتساب.",
    href: "/omra-sur-mesure",
    image: "/omra-hub/sur-mesure.webp",
    imageAlt: "عمرة حسب الطلب: فنادق قريبة من الحرم، تأشيرة، طيران ووسائل نقل",
    period: null,
    fromPrice: null,
    priceNote: null,
  },
]
