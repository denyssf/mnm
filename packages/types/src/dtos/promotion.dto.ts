import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DiscountType } from '@prisma/client';

export class CreatePromotionDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @IsEnum(DiscountType)
  discountType!: DiscountType;

  @IsNumber()
  @Min(0)
  discountValue!: number;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsBoolean()
  @IsOptional()
  requiresCode?: boolean;

  @IsString()
  @IsOptional()
  promoCode?: string | null;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  startDate?: Date | null;
  
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  endDate?: Date | null;

  @IsNumber()
  @IsOptional()
  @Min(0)
  usageLimit?: number | null;

  @IsArray()
  @IsUUID('4', { each: true })
  productIds!: string[];

  // --- CAMPOS ADICIONADOS ---
  @IsBoolean()
  @IsOptional()
  isFreeShipping?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  minSpendForFreeShipping?: number | null;
}

export class UpdatePromotionDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @IsEnum(DiscountType)
  @IsOptional()
  discountType?: DiscountType;

  @IsNumber()
  @Min(0)
  @IsOptional()
  discountValue?: number;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsBoolean()
  @IsOptional()
  requiresCode?: boolean;

  @IsString()
  @IsOptional()
  promoCode?: string | null;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  startDate?: Date | null;
  
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  endDate?: Date | null;

  @IsNumber()
  @IsOptional()
  @Min(0)
  usageLimit?: number | null;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  productIds?: string[];

  // --- CAMPOS ADICIONADOS ---
  @IsBoolean()
  @IsOptional()
  isFreeShipping?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  minSpendForFreeShipping?: number | null;
}