import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AudioProvider } from "@/context/AudioContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
  themeColor: "#28445A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "PlayMU - The Islamic Learning Adventure",
    template: "%s | PlayMU",
  },
  description:
    "Platform pembelajaran PAI dan Kemuhammadiyahan interaktif berbasis gamifikasi dan petualangan untuk siswa SMP Muhammadiyah.",
  keywords: [
    "PlayMU",
    "PAI",
    "Kemuhammadiyahan",
    "ISMUBA",
    "Gamifikasi Pendidikan",
    "SMP Muhammadiyah",
  ],
  manifest: "/manifest.json",
  openGraph: {
    title: "PlayMU - The Islamic Learning Adventure",
    description:
      "Jelajahi Gerbang Al-Islam dan Kemuhammadiyahan melalui petualangan kuis interaktif yang menyenangkan.",
    type: "website",
    locale: "id_ID",
    siteName: "PlayMU",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-playmu-cream text-playmu-navy font-sans" suppressHydrationWarning>
        <AudioProvider>{children}</AudioProvider>
      </body>
    </html>
  );
}
