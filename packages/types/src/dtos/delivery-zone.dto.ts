import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateDeliveryZoneDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsNumber()
  @IsPositive()
  deliveryFee!: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateDeliveryZoneDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  deliveryFee?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}