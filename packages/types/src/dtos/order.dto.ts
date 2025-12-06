import 'reflect-metadata';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsInt,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
  IsEnum,
  IsOptional,
  IsNumber,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { OrderStatus, DeliveryType } from '@prisma/client';

class OrderItemAddonDto {
  @IsUUID()
  addonId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

class OrderItemDto {
  @IsUUID()
  productId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemAddonDto)
  @IsOptional()
  addons?: OrderItemAddonDto[];

  @IsString()
  @IsOptional()
  notes?: string;
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  customerName!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  customerPhone!: string;

  @IsEnum(DeliveryType)
  deliveryType!: DeliveryType;
  
  @ValidateIf(o => o.deliveryType === DeliveryType.DELIVERY)
  @IsString()
  @IsNotEmpty({ message: 'O endereço de entrega é obrigatório.' })
  @MinLength(5)
  deliveryAddress?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];

  @ValidateIf(o => o.deliveryType === DeliveryType.DELIVERY)
  @IsUUID()
  @IsOptional()
  deliveryZoneId?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsNumber()
  @IsOptional()
  discountAmount?: number;

  @IsUUID()
  @IsOptional()
  promotionId?: string;

  @IsString()
  @IsOptional()
  paymentMethod?: string; // payment method

  @IsNumber()
  @IsOptional()
  changeFor?: number; // troco para
}

export class UpdateOrderDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  customerName?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  customerPhone?: string;
  
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  deliveryAddress?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  @IsOptional()
  items?: OrderItemDto[];
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status!: OrderStatus;
}