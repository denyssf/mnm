"use client";

import { ReactNode } from "react";
import { FloatingActionButtons } from "./floating-action-buttons";
// A importação do ThemeToggle foi removida daqui

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* O botão de tema fixo foi removido daqui */}

      {/* Menu Flutuante no canto inferior direito (este permanece) */}
      <FloatingActionButtons />

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </>
  );
}