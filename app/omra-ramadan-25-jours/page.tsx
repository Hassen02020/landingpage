import type { Metadata } from "next"
import { SITE_URL } from "@/lib/config"
import { LandingView } from "@/app/p/[slug]/LandingView"
import { HERO_IMAGE } from "@/app/omra-offres/shared"
import { CATEGORY, DESIGN, EXTRAS, OFFERS, SLUG } from "./content"

// « عمرة 25 يوم » : même rendu que /p/omra-ramadan-complet, contenu fixe dans le code (aucune lecture ni écriture en base).
// Aucun formulaire : contact direct WhatsApp (suivi de clic existant, niche = adresse de la page ; un clic n'est ni une conversation ni une vente).
export const metadata: Metadata = {
  title: CATEGORY.seo_title ?? undefined,
  description: CATEGORY.seo_description ?? undefined,
  robots: { index: false, follow: true }, // page publicitaire : hors des moteurs de recherche, comme /p/
  alternates: { canonical: `${SITE_URL}/${SLUG}` },
  openGraph: {
    title: CATEGORY.seo_title ?? undefined,
    description: CATEGORY.seo_description ?? undefined,
    url: `${SITE_URL}/${SLUG}`,
    siteName: "Easy2Book",
    type: "website",
    locale: "ar_TN",
    images: [{ url: `${SITE_URL}/hotel/maysan-facade.jpg`, alt: CATEGORY.name }],
  },
}

export default function OmraRamadan25JoursPage() {
  // contact direct (décision du propriétaire, 08/12/2026) : « احجز مكانك الآن » ouvre WhatsApp ; formulaire et avis non affichés
  return <LandingView category={CATEGORY} offers={OFFERS} design={DESIGN} direct extras={{ ...EXTRAS, heroImage: HERO_IMAGE }} />
}
