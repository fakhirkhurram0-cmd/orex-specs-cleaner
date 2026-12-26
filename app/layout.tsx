
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orex Specs Cleaner | Professional Eyewear Cleaning Solutions",
  description:
    "Wholesale eyewear cleaning solutions for optical shops in Karachi, Pakistan."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
