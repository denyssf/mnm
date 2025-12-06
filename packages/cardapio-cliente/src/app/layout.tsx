import "reflect-metadata";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { CartProvider } from "@/context/cart-provider";
import { MainLayout } from "@/components/main-layout";
import { ThemeProvider } from "@/components/theme-provider"; // Importa o Provedor de Tema
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Nosso Cardápio | MenuNaMão",
  description: "Faça seu pedido online",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <CartProvider>
            <MainLayout>{children}</MainLayout>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}