import { FinancialEntryType } from '@prisma/client';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsDate,
  IsOptional,
  IsUrl,
  IsUUID,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateFinancialCategoryDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(FinancialEntryType)
  type!: FinancialEntryType;
}

export class CreateFinancialEntryDto {
  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsEnum(FinancialEntryType)
  type!: FinancialEntryType;

  @Type(() => Date)
  @IsDate()
  date!: Date;

  @IsUUID()
  categoryId!: string;

  @IsUrl()
  @IsOptional()
  invoiceUrl?: string;
}