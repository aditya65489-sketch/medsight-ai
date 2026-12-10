import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedSight AI | Healthcare Analytics & ML Dashboard",
  description: "AI-powered healthcare data visualization, ML billing predictor, and Gemini analytics copilot.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
