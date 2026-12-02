import type { Metadata } from "next";
import HomePage from "../../page";

const title = "Eng. Ahmed Elsisi | Digital Business Card";
const description =
  "Software Engineer · Founder @ AcademyOS AI · IT Support @ Orascom. Explore selected work and connect.";
const previewImage = "https://my-digital-card-6q9p.vercel.app/uploads/og-card-portrait-v6.jpg";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/share/portrait-v6",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/share/portrait-v6",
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
        alt: "Eng. Ahmed Elsisi's digital business card with the supplied professional portrait artwork",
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

export default function PortraitSharePage() {
  return <HomePage />;
}
