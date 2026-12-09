import type { Metadata } from "next"
import { SITE_URL } from "@/lib/config"
import { HubView } from "./HubView"

const title = "عروض العمرة 2027 | Easy2Book"
const description =
  "اكتشف عروض العمرة 2027 من Easy2Book: شهر كامل، 25 يوماً، العشر الأواخر، شوال والعمرة حسب الطلب. الأسعار حسب نوع الغرفة والتوفر يؤكده المستشار."

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: true },
  alternates: { canonical: `${SITE_URL}/omra-offres-2027` },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/omra-offres-2027`,
    siteName: "Easy2Book",
    type: "website",
    locale: "ar_TN",
    images: [
      {
        url: `${SITE_URL}/omra-hero.jpg`,
        width: 1600,
        height: 466,
        alt: "عروض العمرة 2027 مع Easy2Book",
      },
    ],
  },
}

export default function OmraOffers2027Page() {
  return <HubView />
}
