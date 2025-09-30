import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "@/components/WalletProvider";
import { Navbar } from "@/components/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "SukukFi - Shariah-Compliant Micro-Financing",
  description: "Empowering Malaysian micro-entrepreneurs through decentralized, interest-free profit-sharing agreements on Solana",
  keywords: ["DeFi", "Islamic Finance", "Micro-financing", "Solana", "Shariah-compliant", "Mudarabah"],
  authors: [{ name: "SukukFi Team" }],
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased bg-background text-foreground`}>
        <WalletProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <footer className="bg-white border-t border-border py-8 mt-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                  <p className="text-text-muted">
                    Built with ❤️ for the Malaysian entrepreneurial community
                  </p>
                  <p className="text-sm text-text-muted mt-2">
                    Shariah-compliant • Transparent • Decentralized
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </WalletProvider>
      </body>
    </html>
  );
}
