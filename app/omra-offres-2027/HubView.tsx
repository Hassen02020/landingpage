"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { buildWhatsAppUrl, handleWhatsAppClick, trackEvent } from "@/lib/tracking"
import { SiteHeader } from "@/app/components/SiteHeader"
import { SiteFooter } from "@/app/components/SiteFooter"
import { Countdown } from "@/app/p/[slug]/Countdown"
import { PROMO_DEADLINE, PROMO_NOTE_AR } from "@/lib/promo-alert"
import { HUB_OFFERS, HUB_SLUG, type HubOffer } from "./offers"

// Paramètres de campagne reportés sur les liens vers les pages d'offre (l'attribution est aussi gardée en mémoire par AttributionTracker).
const CAMPAIGN_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ad_id", "adset_id", "campaign_id", "fbclid", "ttclid", "gclid"]

const WA_MESSAGE = "السلام عليكم، أريد الاستفسار عن عروض العمرة 2027 وأرجو مساعدتي في اختيار البرنامج المناسب."

const money = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")

function campaignQuery(search: string): string {
  const src = new URLSearchParams(search)
  const out = new URLSearchParams()
  for (const k of CAMPAIGN_PARAMS) {
    const v = src.get(k)
    if (v) out.set(k, v.slice(0, 255))
  }
  const q = out.toString()
  return q ? `?${q}` : ""
}

function Card({ offer, qs }: { offer: HubOffer; qs: string }) {
  const available = offer.href !== null
  return (
    <article
      data-offer={offer.id}
      className="flex flex-col overflow-hidden rounded-2xl border border-[var(--e2b-line-omra)] bg-white shadow-sm"
    >
      {offer.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={offer.image} alt={offer.imageAlt} width={720} height={480} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
      ) : (
        <div
          aria-hidden="true"
          className="flex aspect-[3/2] w-full items-center justify-center bg-gradient-to-br from-[var(--e2b-blue)] to-[var(--e2b-blue-600)] text-5xl"
        >
          🕌
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-extrabold leading-snug text-[var(--e2b-ink)]">{offer.name}</h3>
          {offer.badge && (
            <span className="shrink-0 rounded-full bg-[var(--e2b-yellow)] px-3 py-1 text-xs font-bold text-[var(--e2b-ink)]">{offer.badge}</span>
          )}
        </div>
        <p className="text-[15px] leading-relaxed text-slate-700">{offer.description}</p>
        {offer.period && <p className="text-sm font-semibold text-[var(--e2b-blue)]">📅 {offer.period}</p>}
        {offer.fromPrice !== null && (
          <p className="text-sm text-slate-800">
            ابتداءً من <strong className="text-lg text-[var(--e2b-blue)]"><span dir="ltr">{money(offer.fromPrice)}</span> د.ت</strong>
            {offer.priceNote ? ` ${offer.priceNote}` : ""}
          </p>
        )}
        <div className="mt-auto pt-2">
          {available ? (
            <Link
              href={`${offer.href}${qs}`}
              data-cta="offer"
              onClick={() =>
                trackEvent("ViewContent", {
                  product: "omra",
                  niche: HUB_SLUG,
                  content_name: offer.name,
                  content_category: "Omra Hub Card",
                  content_ids: offer.id,
                  content_location: offer.href,
                })
              }
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[var(--e2b-blue)] px-5 py-3 text-base font-bold text-white transition hover:bg-[var(--e2b-blue-dark)]"
            >
              اكتشف العرض
            </Link>
          ) : (
            <span
              data-cta="soon"
              aria-disabled="true"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-dashed border-[var(--e2b-blue-300)] bg-[var(--e2b-blue-50)] px-5 py-3 text-base font-bold text-[var(--e2b-blue)]"
            >
              التفاصيل قريباً
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export function HubView() {
  const [qs, setQs] = useState("")
  const viewed = useRef(false)

  useEffect(() => {
    setQs(campaignQuery(window.location.search))
    if (viewed.current) return
    viewed.current = true
    trackEvent("ViewContent", {
      product: "omra",
      niche: HUB_SLUG,
      content_name: "عروض العمرة 2027",
      content_category: "Omra Hub",
      content_ids: HUB_SLUG,
    })
  }, [])

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-[var(--e2b-surface-omra)] text-[var(--e2b-ink)]" style={{ fontFamily: "Tahoma, 'Segoe UI', 'Noto Naskh Arabic', system-ui, sans-serif" }}>
      <SiteHeader
        current="/omra"
        menuLabel="القائمة"
        nav={[
          { href: "/voyages-organises", label: "رحلات منظمة" },
          { href: "/omra", label: "العمرة" },
          { href: "/summer-vibes", label: "عروض الفنادق" },
        ]}
        tagline="عروض العمرة 2027"
        taglineOnMobile
        phoneAriaLabel="اتصل بنا"
        cta={
          <a
            href={buildWhatsAppUrl(WA_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="whatsapp-header"
            onClick={(e) => handleWhatsAppClick(e, { product: "omra", location: "hub-header", niche: HUB_SLUG })}
            className="shrink-0 rounded-full bg-[var(--e2b-wa)] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[var(--e2b-wa-dark)] sm:px-6 sm:py-3 sm:text-base"
          >
            واتساب
          </a>
        }
      />
      <Countdown deadline={PROMO_DEADLINE} lang="ar" note={PROMO_NOTE_AR} />
      <div className="bg-[var(--e2b-blue)] px-4 pb-14 pt-8 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">عروض العمرة 2027</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">
            اختر برنامج العمرة الذي يناسبك واكتشف تفاصيل الرحلة والإقامة والخدمات.
          </p>
        </div>
      </div>

      <main className="mx-auto -mt-8 max-w-5xl px-4 pb-16">
        <section aria-labelledby="programmes">
          <h2 id="programmes" className="sr-only">برامج العمرة</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {HUB_OFFERS.map((o) => (
              <Card key={o.id} offer={o} qs={qs} />
            ))}
          </div>
        </section>

        {/* Vidéo de présentation des offres (fichier du site, aucun service tiers) : chargée seulement à la lecture */}
        <section aria-labelledby="video-hub" className="mt-12 text-center">
          <h2 id="video-hub" className="text-xl font-extrabold">شاهد الفيديو</h2>
          <div className="mx-auto mt-4 w-full max-w-[320px] overflow-hidden rounded-2xl bg-white shadow-sm">
            <video
              controls
              playsInline
              preload="none"
              poster="/omra-offres-2027-poster.webp"
              aria-label="فيديو تقديم عروض العمرة 2027 من Easy2Book"
              className="aspect-[9/16] w-full bg-black object-cover"
            >
              <source src="/omra-offres-2027.mp4" type="video/mp4" />
            </video>
          </div>
        </section>

        <section aria-labelledby="aide" className="mt-12 rounded-2xl bg-white p-6 text-center shadow-sm">
          <h2 id="aide" className="text-xl font-extrabold">تحتاج مساعدة في اختيار البرنامج؟</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-700">راسلنا على واتساب ويجيبك فريق Easy2Book.</p>
          <a
            href={buildWhatsAppUrl(WA_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="whatsapp"
            onClick={(e) => handleWhatsAppClick(e, { product: "omra", location: "hub", niche: HUB_SLUG })}
            className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[var(--e2b-wa)] px-6 py-3 text-base font-bold text-white transition hover:bg-[var(--e2b-wa-dark)]"
          >
            تواصل معنا على واتساب
          </a>
        </section>
      </main>

      <SiteFooter
        lang="ar"
        whatsappHref={buildWhatsAppUrl(WA_MESSAGE)}
        onWhatsApp={(e) => handleWhatsAppClick(e, { product: "omra", location: "hub-footer", niche: HUB_SLUG })}
      />
    </div>
  )
}
