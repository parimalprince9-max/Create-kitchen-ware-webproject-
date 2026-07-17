import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScriptKit — Topic likho, poora YouTube script paao",
  description:
    "YouTube creators ke liye AI upload kit: hooks, timestamped script, titles, description, tags aur thumbnail text — English, Hindi, Hinglish ya Gujarati mein. 30 seconds mein.",
  openGraph: {
    title: "ScriptKit — YouTube Script Generator",
    description:
      "Topic likho → poora YouTube script, 30 seconds mein. English, Hindi, Hinglish, Gujarati.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
