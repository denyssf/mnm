"use client"

import ProductForm from "../product-form"; // <-- CORREÇÃO APLICADA AQUI
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function NewProductPage() {
  const router = useRouter()

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Adicionar Novo Produto</h1>
          <p className="text-muted-foreground">
            Preencha os detalhes do novo produto.
          </p>
        </div>
      </div>
      <ProductForm />
    </div>
  )
}