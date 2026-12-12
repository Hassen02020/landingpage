import type { Metadata } from "next"
import { SITE_URL } from "@/lib/config"

export const metadata: Metadata = {
  alternates: { canonical: "/omra" },
  title: "عمرة رمضان 2027 + عمرة شوال — Easy2Book 🕋",
  description:
    "رحلة عمرة ابتداءً من 4800 د.ت — فندق أرائك غزة ⭐⭐⭐ — تأشيرة + تأمين + طيران — أفواج 27 جانفي و18 فيفري و15 مارس 2027، وعرض شوال VIP مع دبي. احجز مكانك الآن مع Easy2Book!",
  openGraph: {
    title: "عمرة رمضان 2027 + شوال — ابتداءً من 4800 د.ت 🕋 Easy2Book",
    description:
      "✅ فندق قريب من الحرم ✅ تأشيرة + تأمين ✅ طيران ✅ مرافقة نسائية ✅ هدايا للمعتمرين — الأفواج: 27 جانفي | 18 فيفري | 15 مارس 2027 + عرض شوال VIP مع دبي",
    type: "website",
    url: `${SITE_URL}/omra`,
    siteName: "Easy2Book",
    images: [
      {
        url: `${SITE_URL}/og-easy2book.jpg`,
        width: 1200,
        height: 630,
        alt: "Easy2Book عمرة رمضان 2027",
      },
    ],
    locale: "ar_TN",
  },
  twitter: {
    card: "summary_large_image",
    title: "عمرة رمضان 2027 + شوال — ابتداءً من 4800 د.ت 🕋",
    description: "احجز رحلة عمرتك في رمضان 2027 مع Easy2Book — ابتداءً من 4800 د.ت",
    images: [`${SITE_URL}/og-easy2book.jpg`],
  },
}

export default function OmraLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
