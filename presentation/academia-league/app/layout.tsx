import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Academia League Next.js Demo",
  description: "Presentation demo app for explaining Next.js choices",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
