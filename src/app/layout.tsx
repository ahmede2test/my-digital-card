import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const cardTitle = "Eng. Ahmed Elsisi | Digital Business Card";
const cardDescription =
  "Software Engineer · Founder @ AcademyOS AI · IT Support @ Orascom. Explore selected work and connect.";

export const metadata: Metadata = {
  metadataBase: new URL("https://my-digital-card-6q9p.vercel.app"),
  title: cardTitle,
  description: cardDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Eng. Ahmed Elsisi | Digital Business Card",
    title: cardTitle,
    description: cardDescription,
    images: [
      {
        url: "/uploads/og-card-portrait-v6.jpg",
        secureUrl: "https://my-digital-card-6q9p.vercel.app/uploads/og-card-portrait-v6.jpg",
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: "Eng. Ahmed Elsisi — Software Engineer, Founder at AcademyOS AI, IT Support at Orascom",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: cardTitle,
    description: cardDescription,
    images: ["/uploads/og-card-portrait-v6.jpg"],
  },
  icons: {
    icon: "/uploads/icon.png?v=3",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}