"use client"

import { useState } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { deleteProduct, updateProduct } from "./product-service"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import ProductQuickForm from "./product-quick-form"
// --- CORREÇÃO APLICADA AQUI: Importando os tipos da fonte da verdade ---
import { Product, ProductStatus } from "@mnm/types"

const daysOfWeek = [
  { id: 0, label: "Dom" },
  { id: 1, label: "Seg" },
  { id: 2, label: "Ter" },
  { id: 3, label: "Qua" },
  { id: 4, label: "Qui" },
  { id: 5, label: "Sex" },
  { id: 6, label: "Sab" },
]

const ActionsCell = ({ row }: { row: any }) => {
  const product = row.original as Product
  const router = useRouter()
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  const handleDelete = async () => {
    try {
      await deleteProduct(product.id)
      toast.success("Produto apagado com sucesso!")
      router.refresh()
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message)
      } else {
        toast.error("Ocorreu um erro desconhecido.")
      }
    }
  }

  const handleNavigateToFullEdit = () => {
    router.push(`/products/${product.id}/edit`)
  }

  const handleSave = () => {
    setIsEditDialogOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Ações</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
            Editar Rápido
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleNavigateToFullEdit}>
            Editar Completo
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleDelete}
            className="text-red-600 focus:text-red-50 focus:bg-red-600"
          >
            Apagar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edição Rápida: {product.name}</DialogTitle>
        </DialogHeader>
        <ProductQuickForm product={product} onSave={handleSave} />
      </DialogContent>
    </Dialog>
  )
}

export const columns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Produto
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      return <div className="font-semibold">{row.getValue("name")}</div>
    },
  },
  {
    accessorKey: "status",
    header: "Status de Disponibilidade",
    cell: ({ row }) => {
      const product = row.original
      const router = useRouter()

      const handleStatusChange = async (newStatus: ProductStatus) => {
        try {
          await updateProduct(product.id, { status: newStatus })
          toast.success("Status atualizado com sucesso!")
          router.refresh()
        } catch {
          toast.error("Falha ao atualizar o status.")
        }
      }

      return (
        <Select
          onValueChange={handleStatusChange}
          defaultValue={product.status}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ProductStatus.AVAILABLE}>Disponível</SelectItem>
            <SelectItem value={ProductStatus.PAUSED}>Pausado</SelectItem>
            <SelectItem value={ProductStatus.SOLD_OUT}>Esgotado</SelectItem>
          </SelectContent>
        </Select>
      )
    },
  },
  {
    accessorKey: "availableDays",
    header: "Dias da Semana Disponíveis",
    cell: ({ row }) => {
      const product = row.original
      const router = useRouter()
      const [days, setDays] = useState(product.availableDays || [])

      const updateDaysOnServer = async (newDays: number[]) => {
        const originalDays = days
        setDays(newDays)

        try {
          await updateProduct(product.id, { availableDays: newDays })
          toast.success("Disponibilidade de dias atualizada!")
          router.refresh()
        } catch {
          toast.error("Falha ao atualizar os dias.")
          setDays(originalDays)
        }
      }

      const handleDayChange = (dayId: number, checked: boolean) => {
        const newDays = checked
          ? [...days, dayId]
          : days.filter((d) => d !== dayId)
        updateDaysOnServer(newDays)
      }

      const handleAllDaysChange = (checked: boolean) => {
        const newDays = checked ? daysOfWeek.map((d) => d.id) : []
        updateDaysOnServer(newDays)
      }

      const areAllDaysSelected = days.length === daysOfWeek.length

      return (
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 font-semibold">
            <Checkbox
              id={`all-${product.id}`}
              checked={areAllDaysSelected}
              onCheckedChange={(checked) => handleAllDaysChange(!!checked)}
            />
            <label htmlFor={`all-${product.id}`}>ALL</label>
          </div>
          {daysOfWeek.map((day) => (
            <div key={day.id} className="flex items-center space-x-1">
              <Checkbox
                id={`${day.id}-${product.id}`}
                checked={days.includes(day.id)}
                onCheckedChange={(checked) =>
                  handleDayChange(day.id, !!checked)
                }
              />
              <label htmlFor={`${day.id}-${product.id}`}>{day.label}</label>
            </div>
          ))}
        </div>
      )
    },
  },
  {
    accessorKey: "price",
    header: () => <div className="text-right">Preço</div>,
    cell: ({ row }) => {
      const price = parseFloat(row.getValue("price"))
      const formatted = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(price)

      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    id: "actions",
    cell: ActionsCell,
  },
]