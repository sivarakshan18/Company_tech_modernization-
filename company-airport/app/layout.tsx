import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";

// The reference ops interface is set in a geometric-humanist sans (Circular/Aeonik
// class: tall x-height, double-storey `a`, single-storey `g`, flat-flagged `1`).
// Plus Jakarta Sans is the closest freely-available match — Inter reads too grotesk
// for this design's letterforms.
const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Company Airport — Operations",
  description:
    "Employee directory, project tracking, tech-stack governance and delivery analytics, delivered as a real-time 3D airport operations interface.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
