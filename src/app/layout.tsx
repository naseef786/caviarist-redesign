import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";


const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Caviarist — Digital Flagship Cellar",
  description: "Experience the absolute benchmark of luxury sturgeon caviar. Curated selections, white-glove direct cold chain delivery.",
  openGraph: {
    title: "The Caviarist — Digital Flagship Cellar",
    description: "Experience the absolute benchmark of luxury sturgeon caviar. Curated selections, white-glove direct cold chain delivery.",
    images: ["/images/og-share.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${cormorant.variable} ${inter.variable} font-sans min-h-full flex flex-col bg-background text-foreground`}>
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              {/* Floating Header with Theme Toggle */}
              <Header />

              {/* Page Content */}
              <main className="flex-grow pt-20 flex flex-col">
                {children}
              </main>

              {/* Multi-column Footer */}
              <Footer />

              {/* Slide-out cart panel drawer */}
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
