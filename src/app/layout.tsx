import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "APEX GARAGE — Автосервис в Ташкенте | Диагностика, ТО и ремонт",
  description:
    "Профессиональный автосервис в Ташкенте. Честный прайс в сумах, компьютерная диагностика OBD-II, ремонт ходовой, двигателя и КПП, AI-ассистент 24/7.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0E1012] text-[#F5F5F2] antialiased selection:bg-[#E85D04] selection:text-white">
        {children}
      </body>
    </html>
  );
}
