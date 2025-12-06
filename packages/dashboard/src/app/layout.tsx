"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { SocketProvider } from "@/components/socket-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  BarChart, Bot, ClipboardList, Cog, History, LogOut, MapPin, Package,
  Percent, Warehouse, PanelLeftClose, PanelLeftOpen, Landmark // <-- 1. Importa o novo ícone
} from "lucide-react";
import { cn } from "@/lib/utils";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const navItems = [
  { href: "/orders", icon: ClipboardList, label: "Pedidos" },
  { href: "/delivery-zones", icon: MapPin, label: "Entregas" },
  { href: "/bot", icon: Bot, label: "Bot" },
  { href: "/promotions", icon: Percent, label: "Promoções" },
  { href: "/products", icon: Package, label: "Produtos" },
  { href: "/stock", icon: Warehouse, label: "Estoque" },
  { href: "/reports", icon: BarChart, label: "Relatórios" },
  { href: "/history", icon: History, label: "Histórico" },
  { href: "/financial", icon: Landmark, label: "Financeiro" }, // <-- 2. Adiciona o novo item de menu
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactNode {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const NavLink = ({ href, icon: Icon, label }: typeof navItems[0]) => (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-4 rounded-lg px-4 py-3 transition-all hover:bg-accent hover:text-accent-foreground",
        isClient && pathname.startsWith(href) ? "bg-accent text-accent-foreground" : "text-muted-foreground"
      )}
    >
      {isClient && <Icon className="h-5 w-5" />}
      <span className={cn("truncate", !isSidebarOpen && "hidden")}>{label}</span>
    </Link>
  );

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head />
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SocketProvider>
            <div className="grid min-h-screen w-full" style={{ gridTemplateColumns: isSidebarOpen ? "280px 1fr" : "80px 1fr", transition: "grid-template-columns 0.3s ease-in-out" }}>
              <div className="hidden h-screen flex-col border-r bg-muted/40 md:sticky md:top-0 md:flex">
                <div className="flex h-14 items-center justify-between border-b px-4 lg:h-[60px] lg:px-6">
                  <Link href="/" className="flex items-center gap-2 font-semibold" aria-hidden={!isSidebarOpen}>
                    <span className={cn(isSidebarOpen ? "block" : "hidden")}>Dashboard MNM</span>
                  </Link>
                  <div className="flex items-center gap-2">
                    {isSidebarOpen && <ThemeToggle />}
                    {isClient && (
                      <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                        {isSidebarOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <nav className="grid items-start p-2 text-base font-medium lg:p-4">
                    {navItems.map((item) => <NavLink key={item.href} {...item} />)}
                  </nav>
                </div>
                <div className="mt-auto p-4 border-t">
                  <nav className="grid gap-2">
                    <Link
                      href="/settings"
                      className="flex items-center gap-4 rounded-lg px-4 py-3 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground"
                    >
                      {isClient && <Cog className="h-5 w-5" />}
                      <span className={cn("truncate", !isSidebarOpen && "hidden")}>Configurações</span>
                    </Link>
                    <Link
                      href="/logout"
                      className="flex items-center gap-4 rounded-lg px-4 py-3 text-red-500 transition-all hover:text-red-600"
                    >
                      {isClient && <LogOut className="h-5 w-5" />}
                      <span className={cn("truncate", !isSidebarOpen && "hidden")}>Logout</span>
                    </Link>
                  </nav>
                </div>
              </div>
              <div className="flex flex-col">
                <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
                  {children}
                </main>
              </div>
            </div>
            <Toaster richColors />
          </SocketProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}