import { IsDate, IsEnum, IsNumber, IsOptional, IsString, Min } from "class-validator";
import { Type } from "class-transformer";
import { OrderStatus, Prisma } from "@prisma/client";

export class GetOrderHistoryQueryDto {
    @IsNumber()
    @Min(1)
    @IsOptional()
    @Type(() => Number)
    page?: number;

    @IsNumber()
    @Min(1)
    @IsOptional()
    @Type(() => Number)
    limit?: number;

    @IsDate()
    @IsOptional()
    @Type(() => Date)
    startDate?: Date;
    
    @IsDate()
    @IsOptional()
    @Type(() => Date)
    endDate?: Date;
    
    @IsEnum(OrderStatus)
    @IsOptional()
    status?: OrderStatus;
    
    @IsString()
    @IsOptional()
    customerName?: string;
}


// --- TIPO DETALHADO ADICIONADO AQUI ---
// Este tipo representa um Pedido com todas as suas relações (itens, produtos, etc.)
export type OrderWithDetails = Prisma.OrderGetPayload<{
  include: {
    items: {
      include: {
        product: true;
        addons: {
          include: {
            addon: true;
          }
        }
      }
    },
    deliveryZone: true,
    promotion: true
  }
}>;


export interface HistoryPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrderHistoryResponse {
  // --- CORREÇÃO APLICADA AQUI ---
  // A resposta agora usa o tipo OrderWithDetails, garantindo consistência
  data: OrderWithDetails[];
  meta: HistoryPaginationMeta;
}