import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Learning Fun - Autism Learning App",
  description: "A friendly, interactive learning app designed for children with autism",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body 
        className="antialiased bg-gradient-to-br from-yellow-100 via-amber-100 to-orange-100 min-h-screen font-sans"
        suppressHydrationWarning={true}
      >
        {children}
      </body>
    </html>
  );
}
