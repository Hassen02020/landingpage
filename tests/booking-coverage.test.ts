import { describe, expect, it, vi } from "vitest"

const leads = [
  { id: "l1", offer_id: "o1" }, { id: "l2", offer_id: "o1" }, { id: "l3", offer_id: null }, { id: "l4", offer_id: "o2" },
]
vi.mock("@/lib/server/db", () => {
  class DbError extends Error { constructor(public status: number, public code?: string, m = "x") { super(m) } }
  return {
    DbError, insertOne: vi.fn(), update: vi.fn(),
    select: vi.fn(async (table: string) => {
      if (table === "landing_booking_confirmations") return [
        { lead_id: "l1", supplier_confirmed: "oui", payment_respected: "oui" },
        { lead_id: "l2", supplier_confirmed: "oui", payment_respected: null },
        { lead_id: "l4", supplier_confirmed: "oui", payment_respected: "oui" },
      ]
      if (table === "landing_offers") return [{ id: "o1", payment_terms_defined: true }]
      return []
    }),
  }
})
vi.mock("@/lib/server/crm", () => ({ logActivity: vi.fn() }))
// « test » : dossier marqué is_test. Le filtre central des analyses (selectRealLeads) le retire ; le filtre « doublons seulement » le laisserait passer.
const testLead = { id: "t1", offer_id: "o1" }
vi.mock("@/lib/server/lead-scope", () => ({
  selectLeadsExcludingDuplicates: vi.fn(async () => [...leads, testLead]),
  selectRealLeads: vi.fn(async () => leads),
}))

import { confirmationCoverage } from "@/lib/server/booking-confirmations"

describe("couverture de la confirmation (étape 5)", () => {
  it("compte confirmées / renseignées / réservées ; offre sans conditions définies ou sans offre : jamais confirmée", async () => {
    const c = await confirmationCoverage({ from: "2026-11-01", to: "2026-11-30" } as any)
    expect(c).toEqual({ migrationApplied: true, booked: 4, entered: 3, confirmed: 1 })
  })

  it("un dossier de test n'entre jamais dans la couverture (analyse : dossiers réels seulement)", async () => {
    const { selectRealLeads, selectLeadsExcludingDuplicates } = await import("@/lib/server/lead-scope")
    const c = await confirmationCoverage({ from: "2026-11-01", to: "2026-11-30" } as any)
    expect(selectRealLeads).toHaveBeenCalled()
    expect(selectLeadsExcludingDuplicates).not.toHaveBeenCalled()
    expect(c.booked).toBe(4) // et non 5 avec le dossier de test
  })
})
