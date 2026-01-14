import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Business Lead Generator",
  description: "Find businesses without websites and reach out to them",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
