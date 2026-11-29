import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "./ClientLayout";
import { Inter } from "next/font/google";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "SafeTrip Explorer PH",
    template: "%s | SafeTrip Explorer PH",
  },
  description:
    "Discover trusted destinations and memorable experiences across the Philippines.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
