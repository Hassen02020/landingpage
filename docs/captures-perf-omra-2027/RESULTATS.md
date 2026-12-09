# Performance mobile — Omra 2027 (mesures locales sur build de production, Lighthouse 12, 3 runs par page)

| Page | Avant (scores perf) | Après (scores perf) |
|---|---|---|
| /omra-ramadan-25-jours | 88, 88, 91 (médiane 88) | 93, 91, 92 puis 87, 94, 93 (médiane 92-93) |
| /omra-10-derniers-jours | 89, 90, 92 (médiane 90) | 93, 89, 95 puis 94, 94, 93 (médiane 93-94) |

Accessibilité 100, bonnes pratiques 96, SEO 69 (noindex volontaire) : inchangés. CLS 0,011 inchangé. Poids de page : 648 Kio → 490 Kio.
Changements : photo d'en-tête recadrée (centre 4:3, rendu identique avec object-cover) en WebP 19 Ko au lieu de 59 Ko JPEG ; 4 photos de galerie Maysan en WebP ; images différées en priorité basse.
