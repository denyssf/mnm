"use client";

import { PromotionsService, PromotionWithProductCount } from "@/services/promotions.service";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Info, Trash2, Play, Pause } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DiscountType } from "@mnm/types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PromotionListProps {
  onEdit: (promotionId: string) => void;
  promotions: PromotionWithProductCount[];
  fetchPromotions: () => void;
  isLoading: boolean;
}

export function PromotionList({ onEdit, promotions, fetchPromotions, isLoading }: PromotionListProps) {

  const handleDelete = async (promotionId: string) => {
    const success = await PromotionsService.remove(promotionId);
    if (success) {
      fetchPromotions();
    }
  };

  const handleToggleActive = async (promotionId: string) => {
    const success = await PromotionsService.toggleActiveState(promotionId);
    if (success) {
      fetchPromotions();
    }
  };
  
  const formatDiscount = (type: DiscountType, value: number) => {
    if (type === DiscountType.PERCENTAGE) {
      return `${value}%`;
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div>
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Nome da Promoção</TableHead>
              <TableHead>Desconto</TableHead>
              <TableHead className="text-center">Produtos</TableHead>
              <TableHead className="text-center">Usos</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead className="w-[160px] text-center">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="h-24 text-center">Carregando promoções...</TableCell></TableRow>
            // --- CORREÇÃO APLICADA AQUI: Adicionamos a verificação 'promotions &&' ---
            ) : promotions && promotions.length > 0 ? (
              promotions.map((promo) => (
                <TableRow key={promo.id} className={cn(!promo.isActive && "text-muted-foreground opacity-60")}>
                  <TableCell>
                    <Badge variant={promo.isActive ? "secondary" : "destructive"}>
                      {promo.isActive ? "Ativa" : "Pausada"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{promo.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{formatDiscount(promo.discountType, promo.discountValue)}</Badge>
                  </TableCell>
                  <TableCell className="text-center">{promo._count.products}</TableCell>
                  <TableCell className="text-center">{promo.usageCount}</TableCell>
                  <TableCell>{format(new Date(promo.createdAt), 'dd/MM/yyyy', { locale: ptBR })}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => handleToggleActive(promo.id)}>
                                        {promo.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{promo.isActive ? 'Pausar promoção' : 'Ativar promoção'}</p></TooltipContent>
                            </Tooltip>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" className="h-7 w-7" disabled={!promo.description}>
                                        <Info className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{promo.description}</p></TooltipContent>
                            </Tooltip>
                        </TooltipProvider>

                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => onEdit(promo.id)}>
                            <Edit className="h-4 w-4" />
                        </Button>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="icon" className="h-7 w-7">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Essa ação não pode ser desfeita. Isso irá deletar permanentemente a promoção "{promo.name}".
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(promo.id)}>Continuar</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={7} className="h-24 text-center">Nenhuma promoção criada.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}