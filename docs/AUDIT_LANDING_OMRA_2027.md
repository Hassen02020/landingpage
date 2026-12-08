# Audit et refonte commerciale — pages d'offre Omra 2027 (08/12/2026)

Branche `feat/omra-sales-conversion-2027` · SHA initial `9512058` (production, déployé) · périmètre : `/omra-10-derniers-jours` et `/omra-ramadan-25-jours`.
**Rien n'est fusionné ni déployé.** Preuves : captures `docs/captures-omra-2027/` (avant = production le 08/12 ; après = rendu local de cette branche), tests, grille de score.

Légende des preuves : **T** = prouvé par tests · **L** = vérifié en local (navigateur) · **P** = vérifié en production (uniquement l'état « avant »).

## 1. Audit — problèmes réels constatés (état « avant », production)

| # | Page | Problème | Preuve | Impact commercial | Priorité | Correction |
|---|---|---|---|---|---|---|
| 1 | 10 nuits | Les cartes de prix affichent « 🛏️ 16 ليلة ». 16 = jours entre les deux dates de Tunis ; ce n'est ni « les dix dernières nuits » du titre, ni les nuits réelles en Arabie saoudite (≈ 15 d'après le programme aérien) | P : texte de la carte (`16 ليلة — 4 أشخاص في الغرفة`) | Contradiction de l'offre, risque de litige | Haute | Nombre de nuits retiré des cartes ; période d'arrivée / départ d'après les vols ; répartition La Mecque / Médine « à confirmer » |
| 2 | Les deux | Premier écran : texte seul, paragraphe de 7 lignes, aucune image. Le prix et le bouton sont visibles, mais rien ne donne envie | P : capture mobile 390 px | Faible désir, faible mémorisation | Haute | Photo réelle Easy2Book (famille de pèlerins) dans l'en-tête, texte raccourci, deux CTA |
| 3 | Les deux | Parcours inversé : points forts → prix → conditions → hôtels → vol → FAQ. Détails des hôtels dupliqués (carte + bloc photo). Aucune chronologie du voyage | P : ordre des sections | Le visiteur ne comprend pas les étapes avant le prix | Haute | Parcours : points forts → programme → hôtels → prix → vol → inclus / à confirmer → réassurance → FAQ → CTA |
| 4 | Les deux | Pas de bloc « séjour à La Mecque / Médine » avec arrivée, départ, nuits. La page 25 jours vend « 25 jours » sans expliquer la répartition | P : titres H2/H3 relevés | Offre floue | Haute | Chronologie en 6 étapes + encadré « مدة الإقامة » (≈ 15 nuits / ≈ 25 nuits d'après les vols), répartition à confirmer |
| 5 | Les deux | Le programme aérien affichait des types d'avion non confirmés (789, 77W, 320, 359) | P : texte du bloc vol | Information non validée présentée comme certaine | Haute | Types d'appareil retirés ; note visible « الأوقات خاضعة للتأكيد النهائي من شركة الطيران ومن التذاكر » |
| 6 | Les deux | Aucune séparation « inclus » / « à confirmer » : une ligne « تفاصيل للتأكيد » seulement. Aucune réassurance | P : bandeau de conditions | Transparence insuffisante, confiance faible | Haute | Deux blocs distincts ; section « لماذا Easy2Book؟ » limitée à des faits |
| 7 | Les deux | Message WhatsApp prérempli en français et générique (« Bonjour Easy2Book, je souhaite des informations sur : … ») sur des pages arabes | P : lien `wa.me` du bouton principal | Moins de réponses qualifiées, campagne non identifiable par le texte | Haute | Messages arabes propres à chaque page (fournis) ; numéro existant inchangé |
| 8 | Les deux | Boutons de cartes « احجز هذا العرض » (promesse de réservation immédiate alors que le conseiller confirme) | P : carte de prix | Attente trompeuse | Moyenne | « اطلب السعر والتوفر » |
| 9 | Les deux | Galeries : toutes les images portent le même texte alternatif (4 × « صور فندق … ») | P : relevé des `alt` | Accessibilité et SEO d'image | Moyenne | `alt` distincts (« … — 1 » à « … — 4 ») |
| 10 | 25 jours | Image de partage générique ; titre SEO sans le prix d'entrée | P : `og:image` | Partage peu attractif | Moyenne | Titres et descriptions spécifiques avec « من 5 900 / 6 700 د.ت » ; image de partage = façade réelle de l'hôtel |
| 11 | Les deux | Section « ما يشمله البرنامج » pour des cartes qui ne sont pas des prestations incluses | P : titre H2 | Laisse croire que tout est inclus | Moyenne | Titre « لمحة عن الرحلة » |

Non modifié (à signaler) : les deux pages restent en `noindex, follow` (décision antérieure : pages publicitaires hors des moteurs de recherche, comme `/p/`). Aucune donnée structurée n'a été ajoutée : aucune évaluation ni offre vérifiable à déclarer sans en inventer.

## 2. Ce qui a été fait (état « après »)

- **Parcours de vente** identique sur les deux pages : points forts (4 cartes) → programme du voyage (6 étapes) → encadré « مدة الإقامة » → hôtel de La Mecque (+ 4 photos) → hôtel de Médine (+ 4 photos) → trois cartes de prix → programme aérien aller et retour (vol, escale, vol) → « مشمول في السعر » → « يؤكدها المستشار قبل الحجز » (10 points) → « لماذا Easy2Book؟ » → FAQ → CTA final WhatsApp.
- **En-tête** : photo réelle `/omra-hero.jpg`, titre propre à chaque offre, prix « ابتداءً من », CTA « اطلب السعر والتوفر » et WhatsApp.
- **WhatsApp** : message arabe prérempli propre à chaque page sur les 11 liens de la page (en-tête, hero, 3 cartes, bloc final, pied de page, barre fixe mobile). Numéro du site inchangé, aucun numéro en dur dans le nouveau code.
- **Code** : `LandingView` reçoit trois options facultatives (`extras.waMessage`, `reserveLabel`, `servicesTitle`, `heroImage`) ; **sans elles, aucune page existante ne change** (T). Contenu commun dans `app/omra-offres/shared.ts`. Texte alternatif des galeries distinct pour toutes les pages utilisant des blocs galerie.
- Données commerciales **non modifiées** : dates, hôtels, prix, vols, horaires.

## 3. Informations commerciales encore à confirmer (affichées « à confirmer » sur les pages)

1. Répartition des nuits La Mecque / Médine (le jour de l'Aïd dépend de l'observation du croissant). Les « ≈ 15 » et « ≈ 25 nuits » sont un **calcul d'après les dates de vol** (arrivée → départ de Médine), pas une donnée de réservation.
2. Devise (**TND supposé**, comme les autres pages Omra), et prix « par personne ».
3. Les billets d'avion sont-ils compris dans le prix ? Visa, transferts (aéroport, entre les deux villes), repas, assurance, accompagnement.
4. Conditions de paiement et d'annulation ; disponibilité.
5. Types d'avion (retirés), horaires (soumis à confirmation finale).

## 4. Grille de score (100 points) — chaque note est justifiée

| Critère | Points | Avant (moy. des 2 pages) | Après | Justification de la note « après » |
|---|---:|---:|---:|---|
| Compréhension de l'offre | 15 | 9 | 14 | Titre, dates, deux étapes, chronologie, encadré de durée. −1 : répartition des nuits non confirmée |
| Hero et première impression | 15 | 6 | 12 | Photo réelle, titre propre, prix, deux CTA. −3 : aucune vidéo propre à ces offres, photo en bandeau recadré |
| Présentation des prix | 15 | 10 | 14 | Trois cartes, « ابتداءً من », aucune fausse réduction. −1 : devise supposée |
| Transparence des prestations | 15 | 6 | 14 | Inclus / à confirmer séparés, note vol, nuits signalées. −1 : paiement et annulation inconnus |
| Hôtels et programme | 10 | 6 | 9 | Chronologie, deux hôtels avec photos réelles. −1 : pas de nuits par hôtel |
| Confiance et réassurance | 10 | 4 | 7 | Faits uniquement (contact, questions sans engagement, confirmation). Aucun avis ni certification inventés, donc plafonné |
| Conversion WhatsApp | 15 | 9 | 14 | Message arabe par page, 11 liens, barre mobile. −1 : envoi réel non testé (liens vérifiés sans message envoyé) |
| Mobile et performance | 5 | 4 | 4 | 0 défilement horizontal de 360 à 1440 px (L) ; Lighthouse non exécuté |
| **Total** | **100** | **54** | **88** | |

**Objectif de 90 non atteint (88/100)** : l'écart tient à des éléments qu'on ne peut pas inventer (vidéo, nuits par hôtel, paiement et annulation, avis). Ils sont notés dans « à confirmer ».

## 5. Vérifications

- **T** : `tsc` 0 erreur ; `tests/omra-offres-ventes.test.ts` (19) : prix et dates, cartes sans nombre de nuits, ordre du parcours, vols sans types d'avion, note de confirmation, blocs « à confirmer », FAQ, messages WhatsApp, `alt` distincts, `LandingView` inchangé sans options.
- **L** : 12 contrôles (2 pages × 360, 390, 430, 768, 1024, 1440 px) : aucun défilement horizontal, aucune image cassée, toutes les images avec `alt`, un seul H1, 11 liens WhatsApp conformes (numéro et texte de la page), aucune erreur console.
- **CI** : à lire sur la PR.
- **P** : rien de cette branche n'est en production.
