"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HistoryIcon } from "./icons/history-icon";
import { LoginIcon } from "./icons/login-icon";
import { CouponsIcon } from "./icons/coupons-icon";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function FloatingActionButtons() {
  const [isOpen, setIsOpen] = useState(false);

  const buttonStyle = "bg-slate-100 dark:bg-zinc-800";

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-3">
      {/* Botões de Ação que aparecem quando o menu está aberto */}
      <div
        className={cn(
          "flex flex-col items-center gap-3 transition-all duration-300 ease-in-out",
          isOpen
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-4 pointer-events-none"
        )}
      >
        <Button variant="outline" size="icon" className={buttonStyle}>
          <CouponsIcon className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Meus Cupons</span>
        </Button>
        <Button variant="outline" size="icon" className={buttonStyle}>
          <HistoryIcon className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Ver Histórico</span>
        </Button>
        <Button variant="outline" size="icon" className={buttonStyle}>
          <LoginIcon className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Fazer Login</span>
        </Button>
      </div>

      {/* Botão Principal (FAB) */}
      <Button
        onClick={() => setIsOpen((prev) => !prev)}
        size="icon"
        className="rounded-full h-14 w-14 shadow-lg"
      >
        <Menu
          className={cn(
            "h-6 w-6 transition-all duration-300",
            isOpen ? "rotate-90 scale-0" : "rotate-0 scale-100"
          )}
        />
        <X
          className={cn(
            "absolute h-6 w-6 transition-all duration-300",
            isOpen ? "rotate-0 scale-100" : "-rotate-90 scale-0"
          )}
        />
        <span className="sr-only">Abrir menu de ações</span>
      </Button>
    </div>
  );
}