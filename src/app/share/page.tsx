import type { Metadata } from "next";
import HomePage from "../page";

const title = "Eng. Ahmed Elsisi | Digital Business Card";
const description =
  "Software Engineer · Founder @ AcademyOS AI · IT Support @ Orascom. Explore selected work and connect.";
const previewImage = "https://my-digital-card-6q9p.vercel.app/uploads/og-card-portrait-v6.jpg";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/share",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/share",
    siteName: "Eng. Ahmed Elsisi | Digital Business Card",
    title,
    description,
    images: [
      {
        url: previewImage,
        secureUrl: previewImage,
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: "Ahmed Elsisi's professional digital business card and portrait",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [previewImage],
  },
};

export default function SharePage() {
  return <HomePage />;
}
