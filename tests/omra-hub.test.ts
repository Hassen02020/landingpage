import { describe, expect, it } from "vitest"
import { OMRA_OFFERS } from "../app/omra-offres-2027/offers"

describe("hub des offres Omra 2027", () => {
  it("présente exactement les cinq offres demandées", () => {
    expect(OMRA_OFFERS).toHaveLength(5)
    expect(OMRA_OFFERS.map((offer) => offer.id)).toEqual([
      "ramadan-complet",
      "25-jours",
      "last-ten-days",
      "shawwal",
      "custom",
    ])
  })

  it("relie les trois offres publiées à leurs pages existantes", () => {
    expect(OMRA_OFFERS[0].href).toBe("/p/omra-ramadan-complet")
    expect(OMRA_OFFERS[1].href).toBe("/omra-ramadan-25-jours")
    expect(OMRA_OFFERS[2].href).toBe("/omra-10-derniers-jours")
    expect(OMRA_OFFERS[4].href).toBe("/omra-sur-mesure")
    expect(OMRA_OFFERS[0].niche).toBe("omra-ramadan-complet")
    expect(OMRA_OFFERS[1].niche).toBe("omra-ramadan-25-jours")
    expect(OMRA_OFFERS[2].niche).toBe("omra-10-derniers-jours")
  })

  it("reprend les prix connus sans ajouter de prix à Shawwal ni au sur-mesure", () => {
    expect(OMRA_OFFERS[0].prices?.map((price) => price.amount)).toEqual([5900, 6400, 6900])
    expect(OMRA_OFFERS[1].prices?.map((price) => price.amount)).toEqual([5900, 6200, 6500])
    expect(OMRA_OFFERS[2].prices?.map((price) => price.amount)).toEqual([6700, 7200, 8000])
    expect(OMRA_OFFERS[3].prices).toBeUndefined()
    expect(OMRA_OFFERS[4].prices).toBeUndefined()
  })

  it("garde Shawwal en annonce à venir, sans route ni prix inventés", () => {
    expect(OMRA_OFFERS[3].status).toBe("soon")
    expect(OMRA_OFFERS[3].href).toBeUndefined()
    expect(OMRA_OFFERS[3].period).toBeUndefined()
    expect(OMRA_OFFERS[3].cta).toBe("التفاصيل قريباً")
  })

  it("n'affiche que les dates confirmées sur les deux offres fixes", () => {
    expect(OMRA_OFFERS[1].period).toBe("17 فيفري – 15 مارس 2027")
    expect(OMRA_OFFERS[2].period).toContain("28 فيفري 2027")
    expect(OMRA_OFFERS[2].period).toContain("15 مارس 2027")
    expect(OMRA_OFFERS[0].period).toBeUndefined()
  })
})
