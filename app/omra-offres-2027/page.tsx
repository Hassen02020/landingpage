import type { Metadata } from "next"
import { SITE_URL } from "@/lib/config"
import { HUB_SLUG } from "./offers"
import { HubView } from "./HubView"

// Page d'accueil centrale des campagnes Omra 2027 : elle présente les cinq programmes et renvoie vers la page de chacun.
// Contenu fixe dans le code (aucune lecture ni écriture en base). Aucun prospect n'est créé ici : un clic sur une carte ou sur WhatsApp n'est qu'un événement.
const TITLE = "عروض العمرة 2027 — اختر برنامجك | Easy2Book 🕋"
const DESCRIPTION = "خمسة برامج للعمرة في 2027: شهر كامل بمكة، 25 يوم، العشر الأواخر، شوال، وبرنامج حسب الطلب. اكتشف تفاصيل الرحلة والإقامة والخدمات وتواصل معنا على واتساب."
const OG_IMAGE = "/og-easy2book.jpg"

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false, follow: true }, // page publicitaire : hors des moteurs de recherche, comme les pages d'offre
  alternates: { canonical: `${SITE_URL}/${HUB_SLUG}` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/${HUB_SLUG}`,
    siteName: "Easy2Book",
    type: "website",
    locale: "ar_TN",
    images: [{ url: `${SITE_URL}${OG_IMAGE}`, width: 1200, height: 630, alt: "Easy2Book — عروض العمرة 2027" }],
  },
}

export default function OmraOffres2027Page() {
  return <HubView />
}
