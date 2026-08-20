import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HanCAD — 3D Modeling in the Browser",
  description: "Parametric 3D CAD, built for the web.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
