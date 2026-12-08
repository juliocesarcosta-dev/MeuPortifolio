import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Mesmas fontes do site do NARA
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Júlio César · Discografia",
  description:
    "Portfólio de Júlio César Costa da Silva, desenvolvedor full-stack e gestor do NARA. Cada seção é um álbum.",
};

export const viewport: Viewport = {
  themeColor: "#fff8f1",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${geist.variable} ${geistMono.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
