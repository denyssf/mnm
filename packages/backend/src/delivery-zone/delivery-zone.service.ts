import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeliveryZoneDto, UpdateDeliveryZoneDto } from '@mnm/types';

@Injectable()
export class DeliveryZoneService {
  constructor(private readonly prisma: PrismaService) {}

  // Novo método para criar uma única zona
  create(createDeliveryZoneDto: CreateDeliveryZoneDto) {
    return this.prisma.deliveryZone.create({
      data: createDeliveryZoneDto,
    });
  }

  // Novo método para buscar apenas as zonas ativas (para o cardapio-cliente)
  findAllActive() {
    return this.prisma.deliveryZone.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  // Método original mantido, pode ser útil para o dashboard
  findAll() {
    return this.prisma.deliveryZone.findMany({
      orderBy: { name: 'asc' },
    });
  }

  // Novo método para buscar uma única zona por ID
  findOne(id: string) {
    return this.prisma.deliveryZone.findUnique({
      where: { id },
    });
  }

  // Novo método para atualizar uma única zona
  update(id: string, updateDeliveryZoneDto: UpdateDeliveryZoneDto) {
    return this.prisma.deliveryZone.update({
      where: { id },
      data: updateDeliveryZoneDto,
    });
  }

  // Novo método para remover uma única zona
  remove(id: string) {
    // Adicionar verificação futura se a zona está em uso em algum pedido
    return this.prisma.deliveryZone.delete({
      where: { id },
    });
  }
}