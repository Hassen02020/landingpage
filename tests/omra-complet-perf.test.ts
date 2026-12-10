import { existsSync, statSync } from "node:fs"
import * as ReactNs from "react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeAll, describe, expect, it, vi } from "vitest"
import { CATEGORY, DESIGN, POSTER } from "@/app/omra-sur-mesure/content"

vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: () => undefined }) }))
let LandingView: typeof import("@/app/p/[slug]/LandingView").LandingView
beforeAll(async () => {
  ;(globalThis as { React?: unknown }).React = (ReactNs as { default?: unknown }).default ?? ReactNs
  LandingView = (await import("@/app/p/[slug]/LandingView")).LandingView
})

describe("page « mois complet » : images optimisées (mesure Lighthouse du 10/12/2026)", () => {
  it("l'affiche de la vidéo existe en WebP, plus légère que le JPG d'origine (conservé pour le partage)", () => {
    expect(existsSync("public/omra-ramadan-complet-poster.webp")).toBe(true)
    expect(statSync("public/omra-ramadan-complet-poster.webp").size).toBeLessThan(statSync("public/omra-ramadan-complet-poster.jpg").size)
    expect(existsSync("public/omra-ramadan-complet-poster.jpg")).toBe(true)
  })
  it("les 4 photos de galerie Maysan existent en WebP (déjà en production)", () => {
    for (const n of ["restaurant", "restaurant-entree", "lavabo", "douche"]) expect(existsSync(`public/hotel/maysan-${n}.webp`)).toBe(true)
  })
  it("l'affiche de la vidéo d'en-tête est préchargée en priorité haute", () => {
    const html = renderToStaticMarkup(createElement(LandingView, { category: CATEGORY, offers: [], design: DESIGN }))
    expect(html).toMatch(/<link rel="preload" as="image" href="[^"]+"[^>]*fetchPriority="high"/i)
    expect(html).toContain(POSTER)
  })
})
