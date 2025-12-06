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
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProductStatus, ProductionType } from '@prisma/client';

class AddonDto {
  @IsUUID() @IsOptional() id?: string;
  @IsString() @IsNotEmpty() name!: string;
  @IsString() @IsOptional() description?: string;
  @IsNumber() @Min(0) price!: number;
  @IsString() @IsOptional() imageUrl?: string;
  @IsNumber() @IsOptional() weight?: number;
}

class AddonGroupDto {
  @IsString() @IsOptional() id?: string;
  @IsString() @IsNotEmpty() name!: string;
  @IsBoolean() @IsOptional() required?: boolean;
  @IsNumber() @IsOptional() @Min(0) minQuantity?: number;
  @IsNumber() @IsNotEmpty() @Min(1) maxQuantity!: number;
  @IsArray() @ValidateNested({ each: true }) @Type(() => AddonDto) addons!: AddonDto[];
}

class ProductComponentDto {
  @IsUUID()
  stockPortionId!: string;
}

export class CreateProductDto {
  @IsString() @IsNotEmpty() name!: string;
  @IsString() @IsOptional() description?: string;
  @IsNumber() @Min(0) price!: number;
  @IsUUID() categoryId!: string;
  @IsEnum(ProductionType) @IsOptional() productionType?: ProductionType;
  @IsDate() @Type(() => Date) @IsOptional() markedAsNewAt?: Date | null;
  @IsArray() @IsOptional() @ValidateNested({ each: true }) @Type(() => AddonGroupDto) addonGroups?: AddonGroupDto[];
  @IsArray() @IsOptional() @ValidateNested({ each: true }) @Type(() => ProductComponentDto) components?: ProductComponentDto[];
}

export class UpdateProductDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() description?: string;
  @IsNumber() @Min(0) @IsOptional() price?: number;
  @IsUUID() @IsOptional() categoryId?: string;
  @IsEnum(ProductStatus) @IsOptional() status?: ProductStatus;
  @IsEnum(ProductionType) @IsOptional() productionType?: ProductionType;
  @IsDate() @Type(() => Date) @IsOptional() markedAsNewAt?: Date | null;
  @IsArray() @IsOptional() availableDays?: number[];
  @IsNumber() @IsOptional() serves?: number;
  @IsNumber() @IsOptional() weight?: number;
  @IsArray() @IsOptional() @ValidateNested({ each: true }) @Type(() => AddonGroupDto) addonGroups?: AddonGroupDto[];
  @IsArray() @IsOptional() @ValidateNested({ each: true }) @Type(() => ProductComponentDto) components?: ProductComponentDto[];
}