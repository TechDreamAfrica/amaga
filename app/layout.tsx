import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Ghana Creative AI — Help Build the Future of Ghanaian Storytelling",
    template: "%s · Ghana Creative AI",
  },
  description:
    "Your stories. Your creativity. Our culture. Contribute original Ghanaian stories, scripts, lyrics, poetry and cultural knowledge to an ethically sourced, Ghana-focused creative AI dataset.",
  keywords: [
    "Ghana Creative AI",
    "Ghanaian storytelling",
    "African language model",
    "creative dataset",
    "Twi",
    "Fante",
    "Ewe",
    "Ga",
    "screenwriting",
    "poetry",
  ],
  openGraph: {
    title: "Help Build the Future of Ghanaian Storytelling",
    description:
      "Share your original creative work and help build an AI that understands Ghanaian stories, languages, music, films and creative expressions.",
    type: "website",
    locale: "en_GH",
    images: ["/images/hero-creatives.jpg"],
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ghanacreativeai.org"),
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0E1F3C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GH">
      <body>{children}</body>
    </html>
  );
}
