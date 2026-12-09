"use client"

import Image from "next/image"
import Link from "next/link"
import { buildWhatsAppUrl, handleWhatsAppClick, trackEvent } from "@/lib/tracking"
import { OMRA_HUB_WHATSAPP_MESSAGE, OMRA_OFFERS } from "./offers"

const priceText = (amount: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount)

export function HubView() {
  const whatsappHref = buildWhatsAppUrl(OMRA_HUB_WHATSAPP_MESSAGE)

  return (
    <main dir="rtl" lang="ar" className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-white/15 bg-[#003878] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="text-lg font-extrabold tracking-wide" aria-label="Easy2Book — الصفحة الرئيسية">
            Easy2Book
          </Link>
          <a
            href={whatsappHref}
            onClick={(event) => handleWhatsAppClick(event, { product: "omra", location: "/omra-offres-2027", niche: "omra-offres-2027" })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-bold text-[#003878] transition hover:bg-blue-50"
          >
            تحدث مع مستشار
          </a>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-[#062b55]">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/omra-hero.jpg"
            alt="معتمرون في ساحة المسجد الحرام بمكة المكرمة"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#061d3b]/95 via-[#062b55]/75 to-[#062b55]/35" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-16 text-white sm:px-6 sm:py-24 lg:py-28">
          <p className="mb-4 inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
            Easy2Book · تونس
          </p>
          <h1 className="max-w-3xl text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
            عروض العمرة 2027
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-blue-50 sm:text-lg">
            اختَر برنامج العمرة الذي يناسبك. اطّلع على الأسعار حسب نوع الغرفة، وتواصل مع مستشار Easy2Book لتأكيد التوفر والتفاصيل قبل الحجز.
          </p>
          <a
            href={whatsappHref}
            onClick={(event) => handleWhatsAppClick(event, { product: "omra", location: "/omra-offres-2027", niche: "omra-offres-2027" })}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 font-extrabold text-[#003878] shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            اسأل مستشار Easy2Book على واتساب
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16" aria-labelledby="offers-title">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10">
          <p className="text-sm font-bold text-[#003878]">برامج العمرة</p>
          <h2 id="offers-title" className="text-2xl font-black sm:text-3xl">اختَر العرض المناسب لك</h2>
          <p className="max-w-3xl leading-7 text-slate-600">
            الأسعار بالدينار التونسي للشخص الواحد. يختلف السعر حسب نوع الغرفة، ويؤكد المستشار التوفر والتفاصيل النهائية قبل الحجز.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {OMRA_OFFERS.map((offer, index) => (
            <article
              key={offer.id}
              className={`flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${index === 4 ? "md:col-span-2 xl:col-span-1" : ""}`}
            >
              <div className="h-2 bg-[#003878]" />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#003878]">
                    {offer.status === "soon" ? "قريباً" : offer.status === "quote" ? "حسب الطلب" : "عرض 2027"}
                  </span>
                  <span aria-hidden="true" className="text-2xl text-[#003878]">
                    {offer.id === "ramadan-complet" ? "🕋" : offer.id === "25-jours" ? "🌙" : offer.id === "last-ten-days" ? "✨" : offer.id === "shawwal" ? "📅" : "🧭"}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold leading-8 text-slate-900">{offer.title}</h3>
                <p className="mt-2 min-h-14 leading-7 text-slate-600">{offer.description}</p>

                {offer.period ? (
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">
                    {offer.period}
                  </p>
                ) : null}

                {offer.prices ? (
                  <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                    <p className="mb-3 text-sm font-bold text-[#003878]">السعر للشخص الواحد</p>
                    <ul className="space-y-2">
                      {offer.prices.map((price) => (
                        <li key={price.room} className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-slate-600">{price.room}</span>
                          <strong className="whitespace-nowrap text-base text-slate-950">
                            {priceText(price.amount)} د.ت
                          </strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : offer.status === "soon" ? (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                    سيتم الإعلان عن التاريخ والسعر قريباً.
                  </div>
                ) : (
                  <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                    السعر حسب البرنامج والاختيارات المطلوبة.
                  </div>
                )}

                <div className="mt-auto pt-6">
                  {offer.href ? (
                    <Link
                      href={offer.href}
                      onClick={() => trackEvent("ViewContent", {
                        content_name: offer.title,
                        content_ids: offer.id,
                        content_category: "omra",
                        niche: offer.niche,
                      })}
                      className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#003878] px-5 py-3 text-center font-bold text-white transition hover:bg-[#002b5c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003878]"
                    >
                      {offer.cta}
                    </Link>
                  ) : (
                    <span className="flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-100 px-5 py-3 text-center font-bold text-slate-500" aria-disabled="true">
                      {offer.cta}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#003878] px-4 py-12 text-white sm:px-6 sm:py-14">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-black">تحتاج إلى مساعدة لاختيار عمرتك؟</h2>
            <p className="mt-3 max-w-2xl leading-7 text-blue-100">
              فريق Easy2Book يجيب عن أسئلتك ويساعدك على معرفة تفاصيل البرنامج والتوفر قبل اتخاذ قرار الحجز.
            </p>
          </div>
          <a
            href={whatsappHref}
            onClick={(event) => handleWhatsAppClick(event, { product: "omra", location: "/omra-offres-2027", niche: "omra-offres-2027" })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-white px-6 py-3 font-extrabold text-[#003878] transition hover:bg-blue-50"
          >
            تواصل معنا على واتساب
          </a>
        </div>
      </section>

      <footer className="bg-slate-950 px-4 py-6 text-center text-sm text-slate-300">
        <p>Easy2Book · عروض العمرة 2027</p>
        <Link href="/" className="mt-2 inline-block text-blue-200 underline underline-offset-4">العودة إلى الصفحة الرئيسية</Link>
      </footer>
    </main>
  )
}
