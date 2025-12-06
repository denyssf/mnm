"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
// --- CORREÇÃO APLICADA AQUI ---
import { Product } from "@mnm/types";
import { columns } from "./columns";
import { DataTable } from "../../components/data-table";
import { CategoryManager } from "./category-manager";
import { getProducts } from "./product-service";

interface ProductTableProps {
  initialProducts: Product[];
}

export function ProductTable({ initialProducts }: ProductTableProps) {
  const [products, setProducts] = useState(initialProducts);

  // Esta função será chamada pelo CategoryManager para atualizar a lista de produtos
  const handleCategoriesUpdate = async () => {
    const updatedProducts = await getProducts();
    setProducts(updatedProducts);
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Produtos</h1>
        <div className="flex gap-2">
          <CategoryManager onCategoriesUpdate={handleCategoriesUpdate}>
            <Button variant="outline">Gerenciar Categorias</Button>
          </CategoryManager>
          <Button asChild>
            <Link href="/products/new">Criar Novo Produto</Link>
          </Button>
        </div>
      </div>
      <DataTable columns={columns} data={products} />
    </>
  );
}