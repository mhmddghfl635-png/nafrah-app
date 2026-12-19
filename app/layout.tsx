import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "نفرح | دعوات رقمية تليق بلحظاتكم",
  description: "صمّمي دعوتك الرقمية الأنيقة وشاركيها مع أحبابك وتابعي تأكيدات الحضور بكل سهولة."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
