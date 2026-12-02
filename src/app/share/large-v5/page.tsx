import type { Metadata } from "next";
import HomePage from "../../page";

const title = "Eng. Ahmed Elsisi | Digital Business Card";
const description =
  "Software Engineer · Founder @ AcademyOS AI · IT Support @ Orascom. Explore selected work and connect.";
const previewImage = "https://my-digital-card-6q9p.vercel.app/uploads/og-card-large-v5.jpg";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/share/large-v5",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/share/large-v5",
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
        alt: "Eng. Ahmed Elsisi's professional digital business card featuring his portrait",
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

export default function LargeSharePage() {
  return <HomePage />;
}
