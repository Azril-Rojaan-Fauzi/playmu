import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AudioProvider } from "@/context/AudioContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "PlayMU — The Islamic Learning Adventure",
  description: "Platform pembelajaran PAI dan Kemuhammadiyahan interaktif berbasis gamifikasi dan petualangan.",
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
