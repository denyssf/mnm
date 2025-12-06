import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';

class DeliveryZoneDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @IsPositive()
  deliveryFee: number;

  @IsBoolean()
  isActive: boolean;
}

export class UpsertDeliveryZoneDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeliveryZoneDto)
  zones: DeliveryZoneDto[];
}