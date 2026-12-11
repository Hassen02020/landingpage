import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const view = readFileSync("app/omra/OmraView.tsx", "utf8")
const layout = readFileSync("app/omra/layout.tsx", "utf8")

describe("/omra : carte Chawwal VIP et textes de partage", () => {
  it("la carte VIP renvoie vers la page dédiée, départ provisoire, 5 900 TND par personne", () => {
    expect(view).toContain('href="/p/omra-chawwal-vip"')
    expect(view).toContain("18 مارس 2027 (مؤقت)")
    expect(view).toMatch(/5 900 د\.ت[\s\S]{0,120}للشخص/)
  })
  it("les textes de partage ne citent plus l'ancien Chawwal (4800, 15 mars)", () => {
    expect(layout).not.toMatch(/4800|15 مارس/)
    expect(layout).toContain("5500")
  })
  it("le décompte des groupes gère le cas de deux groupes", () => {
    expect(view).toContain("فوجان")
  })
})

describe("/omra : offres intégrées sans l'ancien Chawwal", () => {
  it("OMRA_PAGE_PACKAGES exclut foj3 (4800, 15 mars) ; DEFAULT_PACKAGES (préréglages) est inchangé", async () => {
    const { OMRA_PAGE_PACKAGES, DEFAULT_PACKAGES } = await import("@/app/omra/packages")
    expect(OMRA_PAGE_PACKAGES.map((p) => p.id)).toEqual(["foj1", "foj2"])
    expect(DEFAULT_PACKAGES).toHaveLength(3)
    expect(Math.min(...OMRA_PAGE_PACKAGES.map((p) => p.price))).toBe(5500)
  })
})
