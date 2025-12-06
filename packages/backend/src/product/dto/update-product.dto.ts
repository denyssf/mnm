import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  ValidateNested,
} from 'class-validator'
import { ProductStatus } from '@prisma/client'

class UpdateAddonDto {
  @IsString()
  @IsOptional()
  id?: string

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string

  @IsString()
  @IsOptional()
  description?: string

  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number

  @IsNumber()
  @IsOptional()
  weight?: number

  @IsUrl()
  @IsOptional()
  imageUrl?: string
}

class UpdateAddonGroupDto {
  @IsString()
  @IsOptional()
  id?: string

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string

  @IsBoolean()
  @IsOptional()
  required?: boolean

  @IsNumber()
  @Min(1, { message: 'A quantidade mínima deve ser pelo menos 1.' })
  @IsOptional()
  minQuantity?: number

  @IsNumber()
  @Min(1, { message: 'A quantidade máxima deve ser pelo menos 1.' })
  @IsOptional()
  maxQuantity?: number

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateAddonDto)
  @IsOptional()
  addons?: UpdateAddonDto[]
}

export class UpdateProductDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string

  @IsString()
  @IsOptional()
  description?: string

  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  categoryId?: string

  @IsNumber()
  @IsOptional()
  weight?: number

  @IsNumber()
  @IsOptional()
  serves?: number

  @IsString()
  @IsOptional()
  productionType?: string

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => UpdateAddonGroupDto)
  addonGroups?: UpdateAddonGroupDto[]

  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus

  @IsInt({ each: true })
  @IsArray()
  @IsOptional()
  availableDays?: number[]
}