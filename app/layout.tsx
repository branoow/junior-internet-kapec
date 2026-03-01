import type { Metadata } from "next";
import { Crimson_Pro, Lora } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Flodly - Turn your visitors into profitable business",
  description: "Smart email campaign builder, made for Developers. The only platform that creates unique & rare UI Kits with TailwindCSS.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sk">
      <body className={`${crimsonPro.variable} ${lora.variable} font-body antialiased bg-background text-foreground`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
