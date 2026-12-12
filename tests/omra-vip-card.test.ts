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
  it("les textes de partage gardent le Chawwal normal (4800, 15 mars) et citent le VIP", () => {
    expect(layout).toContain("4800")
    expect(layout).toContain("15 مارس")
    expect(layout).toContain("عرض شوال VIP مع دبي")
  })
  it("le décompte des groupes gère le cas de deux groupes", () => {
    expect(view).toContain("فوجان")
  })
})

describe("/omra : les deux offres Chawwal coexistent", () => {
  it("le groupe Chawwal normal (4800, 15 mars) reste dans les offres intégrées, à côté de la carte VIP", async () => {
    const { DEFAULT_PACKAGES } = await import("@/app/omra/packages")
    expect(DEFAULT_PACKAGES.map((p) => p.id)).toEqual(["foj1", "foj2", "foj3"])
    expect(DEFAULT_PACKAGES[2]).toMatchObject({ name: "عمرة شوال", price: 4800 })
    expect(view).toContain('href="/p/omra-chawwal-vip"')
  })
})
