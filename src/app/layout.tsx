import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScriptKit — Turn a topic into a full YouTube script",
  description:
    "An AI upload kit for YouTube creators: hooks, timestamped script, titles, description, tags and thumbnail text — in English or Hindi, in about 30 seconds.",
  openGraph: {
    title: "ScriptKit — YouTube Script Generator",
    description:
      "Enter a topic → get a complete YouTube script in about 30 seconds. English or Hindi.",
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
