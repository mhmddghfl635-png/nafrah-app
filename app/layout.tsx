import type { Metadata } from "next";
import { Amiri, Tajawal } from "next/font/google";
import "./globals.css";

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});

export const metadata: Metadata = {
  title: "نُسق | دعوات رقمية بتفاصيل تشبه ذوقك",
  description: "صمّمي دعوة زفاف رقمية تفاعلية أنيقة مع الصور والموسيقى والخريطة وتأكيد الحضور.",
  applicationName: "نُسق",
  language: "ar",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${amiri.variable} ${tajawal.variable}`}>
      <body>{children}</body>
    </html>
  );
}
