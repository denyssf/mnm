import { Type } from 'class-transformer'
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  ValidateNested,
} from 'class-validator'

class AddonDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsString()
  @IsOptional()
  description?: string

  @IsNumber()
  @Min(0)
  price: number

  @IsNumber()
  @IsOptional()
  weight?: number

  @IsUrl()
  @IsOptional()
  imageUrl?: string
}

class AddonGroupDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsBoolean()
  @IsOptional()
  required?: boolean

  @IsNumber()
  @Min(1, { message: 'A quantidade mínima deve ser pelo menos 1.' })
  minQuantity: number

  @IsNumber()
  @Min(1, { message: 'A quantidade máxima deve ser pelo menos 1.' })
  maxQuantity: number

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddonDto)
  addons: AddonDto[]
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsString()
  @IsOptional()
  description?: string

  @IsNumber()
  @Min(0)
  price: number

  @IsString()
  @IsNotEmpty()
  categoryId: string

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
  @Type(() => AddonGroupDto)
  addonGroups?: AddonGroupDto[]
}