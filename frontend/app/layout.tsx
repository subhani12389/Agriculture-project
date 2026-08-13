import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "CinePrime 🎬 | Talent Showcase & Project Recruitment Platform",
  description: "Connect actors, directors, cinematographers, VFX artists, and film professionals with top-tier film production teams, casting calls, and web series projects.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-screen flex flex-col bg-[#07070a] text-gray-100 selection:bg-[#D4AF37] selection:text-black">
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
