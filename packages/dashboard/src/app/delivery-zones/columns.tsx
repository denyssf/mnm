"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DeliveryZone } from "@mnm/types";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const getColumns = (
  onEdit: (zone: DeliveryZone) => void,
  onDelete: (zone: DeliveryZone) => void
): ColumnDef<DeliveryZone>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Bairro
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
  },
  {
    accessorKey: "deliveryFee",
    header: () => <div className="text-center">Taxa de Entrega</div>,
    cell: ({ row }) => (
      <div className="text-center">
        {new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(row.original.deliveryFee)}
      </div>
    ),
  },
  {
    accessorKey: "isActive",
    header: () => <div className="text-center">Status</div>,
    cell: ({ row }) => (
      <div className="text-center">
        <Badge variant={row.original.isActive ? "default" : "destructive"}>
          {row.original.isActive ? "Ativo" : "Inativo"}
        </Badge>
      </div>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const zone = row.original;
      return (
        <div className="text-right">
          <Button variant="ghost" size="icon" onClick={() => onEdit(zone)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-red-500" onClick={() => onDelete(zone)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      );
    },
  },
];