import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "katex/dist/katex.min.css";
import "mafs/core.css";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Learning tool", template: "%s | Learning tool" },
  description: "Short lessons with visuals you can move.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${atkinson.variable} antialiased`}>
      <body className="font-sans text-lg leading-relaxed">{children}</body>
    </html>
  );
}
