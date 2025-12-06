"use client"

import * as React from "react"
// --- CORREÇÃO APLICADA AQUI ---
// Ambos os itens agora são importados da entrada principal do pacote.
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}