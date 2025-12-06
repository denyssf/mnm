"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Order } from "./order-service";
import { OrderStatus } from "@prisma/client";
import { toast } from "sonner";

// Função para traduzir os status
const getStatusLabel = (status: OrderStatus) => {
  switch (status) {
    case "PENDING":
      return "Pendente";
    case "PREPARING":
      return "Em Preparo";
    case "OUT_FOR_DELIVERY":
      return "Saiu para Entrega";
    case "DELIVERED":
      return "Entregue";
    case "CANCELED":
      return "Cancelado";
    case "RETURNED":
        return "Devolvido";
    default:
      return "Desconhecido";
  }
};

export const columns: ColumnDef<Order>[] = [
  {
    accessorKey: "customerName",
    header: "Cliente",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as OrderStatus;
      return <div>{getStatusLabel(status)}</div>;
    },
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ row }) => {
      const total = parseFloat(row.getValue("total"));
      const formatted = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(total);

      return <div className="font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: "createdAt",
    header: "Data do Pedido",
    cell: ({ row }) => {
      const date = new Date(row.getValue("createdAt"));
      const formatted = date.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      return <div>{formatted}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const order = row.original;
      const statuses = Object.values(OrderStatus);

      const handleStatusChange = async (status: OrderStatus) => {
        try {
          const response = await fetch(
            `http://localhost:3001/orders/${order.id}/status`,
            {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ status }),
            },
          );

          if (!response.ok) {
            throw new Error("Falha ao atualizar o status do pedido.");
          }

          toast.success("Status do pedido atualizado com sucesso!");
          // Opcional: Adicionar lógica para recarregar a tabela ou atualizar a linha
          window.location.reload();
        } catch (error) {
          toast.error("Ocorreu um erro ao atualizar o status.");
        }
      };

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Abrir menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Ações</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href={`/orders/${order.id}`}>Ver Detalhes</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Alterar Status</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {statuses.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    disabled={order.status === status}
                    onClick={() => handleStatusChange(status)}
                  >
                    {getStatusLabel(status)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];