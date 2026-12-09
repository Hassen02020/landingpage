export type OmraPrice = { room: string; amount: number }
export type OmraOffer = {
  id: string
  niche: string
  title: string
  description: string
  href?: string
  period?: string
  prices?: OmraPrice[]
  status: "available" | "soon" | "quote"
  cta: string
}

export const OMRA_OFFERS: OmraOffer[] = [
  {
    id: "ramadan-complet",
    niche: "omra-ramadan-complet",
    title: "عمرة شهر كامل بمكة",
    description: "برنامج رمضان بين مكة المكرمة والمدينة المنورة.",
    href: "/p/omra-ramadan-complet",
    prices: [
      { room: "رباعية أو خماسية", amount: 5900 },
      { room: "ثلاثية", amount: 6400 },
      { room: "ثنائية", amount: 6900 },
    ],
    status: "available",
    cta: "اكتشف العرض",
  },
  {
    id: "25-jours",
    niche: "omra-ramadan-25-jours",
    title: "عمرة 25 يوم",
    description: "إقامة بين مكة المكرمة والمدينة المنورة خلال رمضان وبداية شوال.",
    href: "/omra-ramadan-25-jours",
    period: "17 فيفري – 15 مارس 2027",
    prices: [
      { room: "رباعية", amount: 5900 },
      { room: "ثلاثية", amount: 6200 },
      { room: "ثنائية", amount: 6500 },
    ],
    status: "available",
    cta: "اكتشف العرض",
  },
  {
    id: "last-ten-days",
    niche: "omra-10-derniers-jours",
    title: "عمرة العشر الأواخر",
    description: "عِش أجواء العشر الأواخر بين مكة المكرمة والمدينة المنورة.",
    href: "/omra-10-derniers-jours",
    period: "مغادرة تونس: 28 فيفري 2027 · العودة: 15 مارس 2027",
    prices: [
      { room: "رباعية", amount: 6700 },
      { room: "ثلاثية", amount: 7200 },
      { room: "ثنائية", amount: 8000 },
    ],
    status: "available",
    cta: "اكتشف العرض",
  },
  {
    id: "shawwal",
    niche: "omra-shawwal",
    title: "عمرة شوال",
    description: "نعمل على إعداد تفاصيل هذا البرنامج.",
    status: "soon",
    cta: "التفاصيل قريباً",
  },
  {
    id: "custom",
    niche: "omra-sur-mesure",
    title: "عمرة حسب الطلب",
    description: "اختَر البرنامج والمدة والفنادق التي تناسبك، واحصل على عرض سعر خاص.",
    href: "/omra-sur-mesure",
    status: "quote",
    cta: "صمّم عمرتك",
  },
]

export const OMRA_HUB_WHATSAPP_MESSAGE =
  "السلام عليكم، أريد الاستفسار عن عروض العمرة 2027 ومساعدة في اختيار العرض المناسب."
