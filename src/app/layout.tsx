import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "For Mike — In Memory of Michael Linkenhoker",
  description:
    "An interactive 3D memorial space honoring the life and kindness of Michael Linkenhoker.",
  applicationName: "For Mike",
  openGraph: {
    title: "For Mike — In Memory of Michael Linkenhoker",
    description:
      "An interactive 3D memorial space honoring the life and kindness of Michael Linkenhoker.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#8ab9e2",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full w-full overflow-hidden bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}
