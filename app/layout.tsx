import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Four Doors: Private Money for Real Life",
  description:
    "Quiet Inheritance is the only inheritance flow where guardians confirm without seeing wealth, and release proves itself without exposing history. Built on AnomaPay for the BNB Chain Privacy Hackathon.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
