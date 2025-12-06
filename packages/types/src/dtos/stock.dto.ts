import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsUUID,
  IsEnum,
  IsBoolean,
  IsDate,
  Min,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { StockProductType, StockUnit, WeightUnit } from '@prisma/client';

class StockPortionDto {
  @IsUUID()
  @IsOptional()
  id?: string;

  @IsString()
  @IsNotEmpty({ message: 'O nome da porção é obrigatório.' })
  name!: string;

  @IsNumber()
  @Min(0.01, { message: 'A quantidade da porção deve ser positiva.' })
  quantity!: number;

  @IsEnum(WeightUnit)
  unit!: WeightUnit;
}

export class CreateStockItemDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsNumber()
  quantity!: number;

  @IsEnum(StockUnit)
  unit!: StockUnit;

  @IsNumber()
  @Min(0)
  totalValue!: number;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiryDate?: Date;

  @IsBoolean()
  @IsOptional()
  isNonPerishable?: boolean;

  @IsEnum(StockProductType)
  productType!: StockProductType;

  @IsUUID()
  supplierId!: string;

  @IsNumber()
  @IsOptional()
  minQuantityAlert?: number;

  @IsNumber()
  @IsOptional()
  minExpiryAlertDays?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockPortionDto)
  @IsOptional()
  portions?: StockPortionDto[];
}

export class UpdateStockItemDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  @IsOptional()
  quantity?: number;

  @IsEnum(StockUnit)
  @IsOptional()
  unit?: StockUnit;

  @IsNumber()
  @Min(0)
  @IsOptional()
  totalValue?: number;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiryDate?: Date;

  @IsBoolean()
  @IsOptional()
  isNonPerishable?: boolean;

  @IsEnum(StockProductType)
  @IsOptional()
  productType?: StockProductType;

  @IsUUID()
  @IsOptional()
  supplierId?: string;

  @IsNumber()
  @IsOptional()
  minQuantityAlert?: number;

  @IsNumber()
  @IsOptional()
  minExpiryAlertDays?: number;
    
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockPortionDto)
  @IsOptional()
  portions?: StockPortionDto[];
}

export class CreateSupplierDto {
  @IsString() @IsNotEmpty() name!: string;
  @IsString() @IsOptional() phone?: string;
  @IsString() @IsOptional() cnpj?: string;
}

export class UpdateSupplierDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() phone?: string;
  @IsString() @IsOptional() cnpj?: string;
}

export class FindAllStockDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() orderBy?: 'quantity_asc' | 'quantity_desc' | 'totalValue_asc' | 'totalValue_desc';
  @IsDate() @Type(() => Date) @IsOptional() expiryDateStart?: Date;
  @IsDate() @Type(() => Date) @IsOptional() expiryDateEnd?: Date;
}

export class StockEntryDto {
  @IsNumber() @Min(0.01) quantity!: number;
  @IsEnum(WeightUnit) unit!: WeightUnit;
  @IsNumber() @Min(0) entryValue!: number;
  @IsUUID() supplierId!: string;
  @IsString() @IsNotEmpty() password!: string;
}

export class StockExitDto {
  @IsNumber() @Min(0.01) quantity!: number;
  @IsEnum(WeightUnit) unit!: WeightUnit;
  @IsString() @IsOptional() reason?: string;
  @IsString() @IsNotEmpty() password!: string;
}