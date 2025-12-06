"use client";

import { ColumnDef } from "@tanstack/react-table";
import { StockItemWithSupplier } from "./stock.service";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

// --- CORREÇÃO APLICADA AQUI ---
interface ColumnActions {
    onEdit: (item: StockItemWithSupplier) => void;
    onDelete: (id: string) => void;
    onStockEntry: (item: StockItemWithSupplier) => void;
    onStockExit: (item: StockItemWithSupplier) => void; // Ação que faltava
}

export const getColumns = ({ onEdit, onDelete, onStockEntry, onStockExit }: ColumnActions): ColumnDef<StockItemWithSupplier>[] => [
  {
    accessorKey: "name",
    header: "Nome do Item",
  },
  {
    accessorKey: "quantity",
    header: "Quantidade",
    cell: ({ row }) => {
        const item = row.original;
        return <span>{`${item.quantity} ${item.unit}`}</span>
    }
  },
  {
    accessorKey: "totalValue",
    header: "Valor em Estoque (Custo)",
    cell: ({ row }) => {
        return <div className="font-medium">{formatCurrency(row.getValue("totalValue"))}</div>
    }
  },
  {
    accessorKey: "supplier.name",
    header: "Fornecedor",
  },
  {
    accessorKey: "updatedAt",
    header: "Última Movimentação",
     cell: ({ row }) => {
      const date = new Date(row.getValue("updatedAt"));
      return <div>{format(date, 'P p', { locale: ptBR })}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const item = row.original;

      return (
        <AlertDialog>
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menu</span>
                <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Ações</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onStockEntry(item)}>Entrada de Item</DropdownMenuItem>
                {/* --- CORREÇÃO APLICADA AQUI --- */}
                <DropdownMenuItem onClick={() => onStockExit(item)}>Saída de Item</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(item)}>Editar</DropdownMenuItem>
                <AlertDialogTrigger asChild>
                    <DropdownMenuItem className="text-red-600" onSelect={(e) => e.preventDefault()}>Excluir</DropdownMenuItem>
                </AlertDialogTrigger>
            </DropdownMenuContent>
            </DropdownMenu>
             <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza absoluta?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Essa ação não pode ser desfeita. Isso excluirá permanentemente o item "{item.name}" do seu estoque.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(item.id)}>Continuar</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      );
    },
  },
];