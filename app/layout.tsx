import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "نُسق | دعوات رقمية بتفاصيل تشبه ذوقك",
 description: "صمّمي دعوة زفاف رقمية تفاعلية أنيقة مع الصور والموسيقى والخريطة وتأكيد الحضور.",
 applicationName: "نُسق"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
