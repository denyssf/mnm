import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateOrderDto, GetOrderHistoryQueryDto, UpdateOrderStatusDto } from '@mnm/types';
import { PrismaService } from '../prisma/prisma.service';
import { EventsGateway } from '../events/events.gateway';
import { Prisma, StockUnit, WeightUnit } from '@prisma/client';

@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  private convertUnits(quantity: number, fromUnit: StockUnit | WeightUnit, toUnit: StockUnit | WeightUnit): number {
    if (fromUnit === toUnit) return quantity;
    
    // Mapeia todas as unidades para um valor base (Grama, Mililitro, Unidade)
    const conversionMap = {
      G: 1, KG: 1000, MG: 0.001,
      ML: 1, L: 1000,
      UN: 1,
    };

    const fromValue = conversionMap[fromUnit];
    const toValue = conversionMap[toUnit];

    if (!fromValue || !toValue || (['G', 'KG', 'MG'].includes(fromUnit) && ['L', 'ML'].includes(toUnit)) || (['L', 'ML'].includes(fromUnit) && ['G', 'KG', 'MG'].includes(toUnit))) {
      throw new BadRequestException(`Conversão entre ${fromUnit} e ${toUnit} não é suportada.`);
    }

    const quantityInBase = quantity * fromValue;
    return quantityInBase / toValue;
  }

  async create(createOrderDto: CreateOrderDto) {
    const { items, ...orderData } = createOrderDto;

    const productIds = [...new Set(items.map((item) => item.productId))];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      include: {
        components: { 
          include: { 
            stockPortion: { 
              include: { 
                stockItem: true 
              } 
            } 
          } 
        },
      },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException('Um ou mais produtos não foram encontrados.');
    }
    
    const allAddonIds = items.flatMap(item => item.addons?.map(addon => addon.addonId) || []);
    const addonsFromDb = await this.prisma.addon.findMany({ where: { id: { in: allAddonIds } }});

    let deliveryFee = 0;
    if (orderData.deliveryZoneId) {
      const zone = await this.prisma.deliveryZone.findUnique({ where: { id: orderData.deliveryZoneId } });
      if (!zone) throw new NotFoundException(`Zona de entrega com ID ${orderData.deliveryZoneId} não encontrada.`);
      deliveryFee = zone.deliveryFee;
    }

    const itemsTotal = items.reduce((total, item) => {
      const product = products.find((p) => p.id === item.productId);
      let itemTotal = product!.price * item.quantity;
      item.addons?.forEach(itemAddon => {
        const addonInfo = addonsFromDb.find(a => a.id === itemAddon.addonId);
        if(addonInfo) itemTotal += addonInfo.price * itemAddon.quantity;
      });
      return total + itemTotal;
    }, 0);
    
    const total = itemsTotal + deliveryFee - (orderData.discountAmount || 0);

    const newOrder = await this.prisma.$transaction(async (tx) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todaysOrderCount = await tx.order.count({ where: { createdAt: { gte: today, lt: tomorrow } } });
      const dailyOrderNumber = todaysOrderCount + 1;
      
      const order = await tx.order.create({
        data: { ...orderData, total, deliveryFee, dailyOrderNumber },
      });

      for (const item of items) {
        const product = products.find((p) => p.id === item.productId);
        const createdOrderItem = await tx.orderItem.create({
          data: { orderId: order.id, productId: item.productId, quantity: item.quantity, price: product!.price, notes: item.notes },
        });

        if (item.addons?.length) {
          const addonsData = item.addons.map(a => {
            const addonInfo = addonsFromDb.find(dbAddon => dbAddon.id === a.addonId);
            if (!addonInfo) return null;
            return { ...a, orderItemId: createdOrderItem.id, price: addonInfo.price };
          }).filter(Boolean);

          if (addonsData.length > 0) await tx.orderItemAddon.createMany({ data: addonsData as any });
        }
      }

      for (const orderItem of items) {
        const product = products.find(p => p.id === orderItem.productId);
        if (product?.components.length) {
          for (const component of product.components) {
            const { stockPortion } = component;
            const { stockItem } = stockPortion;

            const quantityToRemove = stockPortion.quantity * orderItem.quantity;
            const quantityToRemoveInBaseUnit = this.convertUnits(quantityToRemove, stockPortion.unit, stockItem.unit);

            if (stockItem.quantity < quantityToRemoveInBaseUnit) {
              throw new BadRequestException(`Estoque insuficiente para o componente: ${stockItem.name}.`);
            }
            
            const valuePerUnit = stockItem.totalValue > 0 && stockItem.quantity > 0 ? stockItem.totalValue / stockItem.quantity : 0;
            const valueToRemove = valuePerUnit * quantityToRemoveInBaseUnit;
            
            await tx.stockItem.update({
              where: { id: stockItem.id },
              data: { 
                quantity: { decrement: quantityToRemoveInBaseUnit },
                totalValue: { decrement: valueToRemove }
              }
            });

            await tx.stockMovement.create({
              data: { type: 'SAIDA', quantity: quantityToRemove, unit: stockPortion.unit, reason: `Venda no pedido #${dailyOrderNumber}`, stockItemId: stockItem.id }
            });
          }
        }
      }
      
      return tx.order.findUnique({ where: { id: order.id }, include: { items: { include: { product: true, addons: { include: { addon: true } } } }, deliveryZone: true, promotion: true }});
    });

    this.eventsGateway.sendNewOrder(newOrder);
    this.eventsGateway.sendPrintOrder(newOrder);
    return newOrder;
  }
  
  findAll() {
    return this.prisma.order.findMany({
      include: {
        items: {
          include: {
            product: true,
            addons: { include: { addon: true } }
          },
        },
        deliveryZone: true,
        promotion: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
            addons: { include: { addon: true } }
          },
        },
        deliveryZone: true,
        promotion: true,
      },
    });
  }

  async updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto) {
    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { status: updateOrderStatusDto.status },
      include: {
        items: {
          include: {
            product: true,
            addons: { include: { addon: true } },
          },
        },
        deliveryZone: true,
        promotion: true,
      },
    });
    this.eventsGateway.sendOrderStatusUpdate(updatedOrder);
    return updatedOrder;
  }

  async findHistory(query: GetOrderHistoryQueryDto) {
    const { page = 1, limit = 20, startDate, endDate, status, customerName } = query;
    const skip = (page - 1) * limit;
    const take = limit;
    const where: Prisma.OrderWhereInput = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) {
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        where.createdAt.lte = endOfDay;
      }
    }
    if (status) {
      where.status = status;
    } else {
      where.status = { in: ['DELIVERED', 'CANCELED', 'RETURNED'] };
    }
    if (customerName) {
      where.customerName = { contains: customerName, mode: 'insensitive' };
    }
    const [orders, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: { product: true, addons: { include: { addon: true } } },
          },
          deliveryZone: true,
          promotion: true,
        },
      }),
      this.prisma.order.count({ where }),
    ]);
    const totalPages = Math.ceil(total / limit);
    return {
      data: orders,
      meta: { total, page, limit, totalPages },
    };
  }
}