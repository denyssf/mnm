class DeliveryZoneDto {
  name: string;
  deliveryFee: number;
  isActive: boolean;
}

export class UpsertDeliveryZonesDto {
  zones: DeliveryZoneDto[];
}