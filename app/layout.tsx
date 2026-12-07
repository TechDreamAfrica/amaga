import type { Metadata } from "next";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";

export const metadata: Metadata = {
  title: "Ghana Creative AI — Help Build the Future of Ghanaian Storytelling",
  description:
    "Your stories. Your creativity. Our culture. Help us build an AI that understands Ghanaian stories, languages, music, films, and creative expressions. Share your original work and contribute to the future of African creativity.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#contribute" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-navy focus:text-white focus:px-4 focus:py-2 focus:rounded-md">
          Skip to contribution form
        </a>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
