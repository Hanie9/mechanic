import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GarageProvider } from "@/lib/store";
import { themeBoot } from "@/lib/theme";
import "./globals.css";

const vazir = localFont({
  src: "./fonts/Vazirmatn.ttf",
  variable: "--font-vazir",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: {
    default: "گاراژه | همراه هوشمند خودرو",
    template: "%s | گاراژه",
  },
  description:
    "نشانه ماشینت را بفهم، قبل از اینکه جدی شود. پرسش رایگان روزانه از یار هوشمند، یا طرح ماهانه با یادآور سرویس و پشتیبانی انسان.",
  icons: { icon: "/mark.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0e1014",
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={`${vazir.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full font-sans">
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        <GarageProvider>{children}</GarageProvider>
      </body>
    </html>
  );
}
