import type { Metadata } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import Chrome from "@/components/site/Chrome";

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
      <body>
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
