import React from 'react';
import { DeliveryType, OrderStatus, Prisma } from '@mnm/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Truck, ShoppingBag, DollarSign, Coins } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Criando um tipo completo para o Pedido com todos os seus detalhes
export type OrderWithDetails = Prisma.OrderGetPayload<{
  include: {
    items: {
      include: {
        product: true;
        addons: {
          include: {
            addon: true;
          }
        }
      }
    },
    deliveryZone: true,
    promotion: true
  }
}>;

interface OrderDetailsDialogProps {
  order: OrderWithDetails | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const getStatusLabel = (status: OrderStatus) => {
  const labels: Record<OrderStatus, string> = { PENDING: "Pendente", PREPARING: "Em Preparo", OUT_FOR_DELIVERY: "Saiu para Entrega", DELIVERED: "Entregue", CANCELED: "Cancelado", RETURNED: "Devolvido" };
  return labels[status] || "Desconhecido";
};

const getStatusBadgeClass = (status: OrderStatus) => {
    const classes: Record<OrderStatus, string> = { DELIVERED: 'bg-green-600', CANCELED: 'bg-red-600', RETURNED: 'bg-yellow-600 text-black', PENDING: 'bg-gray-500', PREPARING: 'bg-blue-600', OUT_FOR_DELIVERY: 'bg-orange-500' };
    return classes[status] || 'bg-gray-400';
};

const formatCurrency = (value: number | null | undefined) => {
    if (value === null || value === undefined) return 'N/A';
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

const formatDeliveryType = (deliveryType: DeliveryType) => {
    return deliveryType === 'DELIVERY' ? "Entrega" : "Retirada na Loja";
}

const formatPaymentMethod = (method: string | null | undefined) => {
    if (!method) return "Não informado";
    return method.charAt(0).toUpperCase() + method.slice(1);
}

export function OrderDetailsDialog({ order, open, onOpenChange }: OrderDetailsDialogProps) {
  if (!order) return null;

  const itemsSubtotal = order.total + (order.discountAmount || 0) - (order.deliveryFee || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes do Pedido #{order.dailyOrderNumber || order.id.substring(0, 4)}</DialogTitle>
          <DialogDescription>
            Informações completas sobre o pedido de {order.customerName}.
          </DialogDescription>
        </DialogHeader>
        
        <Card className="shadow-none border-0">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Cliente: {order.customerName}</CardTitle>
                  <CardDescription>
                    Pedido feito em {format(new Date(order.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </CardDescription>
                </div>
                <div>
                    <Badge className={getStatusBadgeClass(order.status)}>{getStatusLabel(order.status)}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-6 text-sm">
                <p className="flex items-center gap-2">
                    {order.deliveryType === 'DELIVERY' ? <Truck className="h-4 w-4 text-muted-foreground" /> : <ShoppingBag className="h-4 w-4 text-muted-foreground" />}
                    <strong>{formatDeliveryType(order.deliveryType)}</strong>
                </p>
                <p><strong>Telefone:</strong> {order.customerPhone}</p>
                {order.deliveryType === 'DELIVERY' && order.deliveryAddress && (
                    <p><strong>Endereço:</strong> {order.deliveryAddress}</p>
                )}
                {order.paymentMethod && (
                    <p className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <strong>Pagamento:</strong> {formatPaymentMethod(order.paymentMethod)}
                    </p>
                )}
                {order.paymentMethod === 'dinheiro' && order.changeFor && (
                   <p className="flex items-center gap-2 pl-6">
                        <Coins className="h-4 w-4 text-muted-foreground" />
                        <strong>Troco para:</strong> {formatCurrency(order.changeFor)}
                   </p>
                )}
                {order.notes && (
                    <Alert variant="destructive" className="mt-4!">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>Atenção: Observações Gerais</AlertTitle>
                        <AlertDescription>{order.notes}</AlertDescription>
                    </Alert>
                )}
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-center">Qtd</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <React.Fragment key={item.id}>
                      <TableRow>
                        <TableCell className="font-semibold">{item.product.name}</TableCell>
                        <TableCell className="text-center">{item.quantity}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.price * item.quantity)}</TableCell>
                      </TableRow>
                      
                      {item.notes && (
                        <TableRow className="bg-amber-50 hover:bg-amber-100/80">
                          <TableCell colSpan={3} className="py-2 pl-8 text-sm text-amber-900 italic">
                            <span className="font-semibold">Obs:</span> {item.notes}
                          </TableCell>
                        </TableRow>
                      )}

                      {item.addons && item.addons.map(addonItem => (
                        <TableRow key={addonItem.id} className="text-sm">
                            <TableCell className="pl-8 text-muted-foreground">↳ {addonItem.addon.name}</TableCell>
                            <TableCell className="text-center text-muted-foreground">{addonItem.quantity}</TableCell>
                            <TableCell className="text-right text-muted-foreground">+ {formatCurrency(addonItem.price * addonItem.quantity)}</TableCell>
                        </TableRow>
                      ))}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex justify-between text-sm">
                    <p>Subtotal dos Itens</p>
                    <p>{formatCurrency(itemsSubtotal)}</p>
                </div>
                {(order.discountAmount || 0) > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                        <p>Desconto ({order.promotion?.name || 'Promoção'})</p>
                        <p>- {formatCurrency(order.discountAmount)}</p>
                    </div>
                )}
                {order.deliveryType === 'DELIVERY' && (
                    <div className="flex justify-between text-sm">
                        <p>Taxa de Entrega</p>
                        <p>{formatCurrency(order.deliveryFee)}</p>
                    </div>
                )}
                <div className="flex justify-between text-lg font-bold">
                    <p>Total do Pedido</p>
                    <p>{formatCurrency(order.total)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
      </DialogContent>
    </Dialog>
  );
}