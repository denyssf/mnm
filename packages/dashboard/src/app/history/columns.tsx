"use client"

import { ColumnDef } from "@tanstack/react-table"
import { OrderStatus } from "@mnm/types"
import { MoreHorizontal, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
// Importando o novo tipo detalhado que acabamos de exportar
import { OrderWithDetails } from "@/components/order-details-dialog"

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

const statusVariantMap: Record<OrderStatus, "default" | "secondary" | "destructive" | "outline"> = {
    PENDING: "default",
    PREPARING: "secondary",
    OUT_FOR_DELIVERY: "secondary",
    DELIVERED: "secondary",
    CANCELED: "destructive",
    RETURNED: "destructive",
};

const statusTextMap: Record<OrderStatus, string> = {
    PENDING: "Pendente",
    PREPARING: "Preparando",
    OUT_FOR_DELIVERY: "Saiu para Entrega",
    DELIVERED: "Entregue",
    CANCELED: "Cancelado",
    RETURNED: "Devolvido",
};

// Usando o tipo OrderWithDetails para garantir consistência
export const getColumns = (onViewDetails: (order: OrderWithDetails) => void): ColumnDef<OrderWithDetails>[] => [
    {
        accessorKey: "dailyOrderNumber",
        header: ({ column }) => (
            <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                # Pedido
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        cell: ({ row }) => <div className="font-medium text-center">{row.original.dailyOrderNumber}</div>
    },
    {
        accessorKey: "customerName",
        header: "Cliente",
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
            <Badge variant={statusVariantMap[row.original.status] || "default"}>
                {statusTextMap[row.original.status] || row.original.status}
            </Badge>
        )
    },
    {
        accessorKey: "total",
        header: () => <div className="text-right">Total</div>,
        cell: ({ row }) => <div className="text-right font-medium">{formatCurrency(row.original.total)}</div>
    },
    {
        accessorKey: "createdAt",
        header: "Data",
        cell: ({ row }) => format(new Date(row.original.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <div className="text-center">
                <Button variant="outline" size="sm" onClick={() => onViewDetails(row.original)}>
                    Ver Detalhes
                </Button>
            </div>
        ),
    },
]