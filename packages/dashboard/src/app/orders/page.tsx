"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useSocket } from "@/components/socket-provider";
import { Order, OrderService } from "./order-service";
import { DeliveryType, OrderStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, Truck, ShoppingBag, DollarSign, Coins, ChevronLeft, ChevronRight } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";

const getStatusConfig = (status: OrderStatus) => {
  const configs: Record<OrderStatus, { label: string; bgClass: string; textClass: string; darkBgClass: string; darkTextClass: string; }> = {
    PENDING: { label: "Pendente", bgClass: "bg-emerald-100", textClass: "text-emerald-800", darkBgClass: "dark:bg-emerald-900/40", darkTextClass: "dark:text-emerald-200" },
    PREPARING: { label: "Em Preparo", bgClass: "bg-amber-100", textClass: "text-amber-800", darkBgClass: "dark:bg-amber-900/40", darkTextClass: "dark:text-amber-200" },
    OUT_FOR_DELIVERY: { label: "Em Rota", bgClass: "bg-blue-100", textClass: "text-blue-800", darkBgClass: "dark:bg-blue-900/40", darkTextClass: "dark:text-blue-200" },
    DELIVERED: { label: "Entregue", bgClass: "bg-slate-100", textClass: "text-slate-800", darkBgClass: "dark:bg-slate-900/40", darkTextClass: "dark:text-slate-200" },
    CANCELED: { label: "Cancelado", bgClass: "bg-red-100", textClass: "text-red-800", darkBgClass: "dark:bg-red-900/40", darkTextClass: "dark:text-red-200" },
    RETURNED: { label: "Devolvido", bgClass: "bg-orange-100", textClass: "text-orange-800", darkBgClass: "dark:bg-orange-900/40", darkTextClass: "dark:text-orange-200" },
  };
  return configs[status] || { label: "Desconhecido", bgClass: "bg-gray-100", textClass: "text-gray-800", darkBgClass: "dark:bg-gray-900/40", darkTextClass: "dark:text-gray-200" };
};

const formatDeliveryType = (deliveryType: DeliveryType) => (deliveryType === 'DELIVERY' ? "Entrega" : "Retirada na Loja");
const formatPaymentMethod = (method: string | null | undefined) => (method ? method.charAt(0).toUpperCase() + method.slice(1) : "Não informado");
const formatCurrency = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const OrderTimer = ({ order }: { order: Order }) => {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (order.status !== 'PENDING' && order.status !== 'PREPARING') return;
    const calculateTime = () => {
      const startTime = new Date(order.updatedAt).getTime();
      const limitInMinutes = order.status === 'PENDING' ? 3 : 30;
      const endTime = startTime + (limitInMinutes * 60 * 1000);
      setTime(endTime - Date.now());
    };
    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [order]);
  
  if (order.status !== 'PENDING' && order.status !== 'PREPARING') return null;

  const isOverdue = time < 0;
  const absoluteTime = Math.abs(time);
  const minutes = Math.floor(absoluteTime / 60000);
  const seconds = Math.floor((absoluteTime % 60000) / 1000);
  const formattedTime = `${isOverdue ? '-' : ''}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return <div className={cn("text-lg font-semibold", isOverdue && "text-red-500 animate-pulse")}>Tempo: {formattedTime}</div>;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { socket } = useSocket();
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());
  const notificationAudioRef = useRef<HTMLAudioElement | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  
  const activeOrders = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELED' && o.status !== 'RETURNED');

  const checkForScroll = useCallback(() => {
    // Adicionado um pequeno timeout para garantir que o DOM está atualizado
    setTimeout(() => {
      const el = scrollRef.current;
      if (el) {
        const hasOverflow = el.scrollWidth > el.clientWidth;
        setCanScrollLeft(el.scrollLeft > 0);
        setCanScrollRight(hasOverflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
      }
    }, 100);
  }, []);

  useEffect(() => {
    notificationAudioRef.current = new Audio('http://localhost:3001/audio/notification.mp3');
    notificationAudioRef.current.loop = true;
    
    OrderService.getOrders().then(orders => {
        setOrders(orders);
        if (orders.length > 0) {
          const initialNewOrders = new Set(orders.filter(o => o.status === 'PENDING').map(o => o.id));
          setNewOrderIds(initialNewOrders);
        }
    });
  }, []);
  
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
        checkForScroll();
        el.addEventListener('scroll', checkForScroll);
        window.addEventListener('resize', checkForScroll);
        
        const observer = new MutationObserver(checkForScroll);
        observer.observe(el, { childList: true, subtree: true });

        return () => {
            el.removeEventListener('scroll', checkForScroll);
            window.removeEventListener('resize', checkForScroll);
            observer.disconnect();
        };
    }
  }, [activeOrders, checkForScroll]);


  useEffect(() => {
    if (newOrderIds.size > 0) {
      notificationAudioRef.current?.play().catch(e => console.error("Erro ao tocar áudio:", e));
    } else {
      notificationAudioRef.current?.pause();
    }
  }, [newOrderIds]);

  useEffect(() => {
    if (!socket) return;
    const handleNewOrder = (newOrder: Order) => {
      setOrders(current => [newOrder, ...current]);
      setNewOrderIds(prev => new Set(prev).add(newOrder.id));
      toast.info(`Novo pedido de ${newOrder.customerName}`);
    };
    const handleStatusUpdate = (updatedOrder: Order) => {
      setOrders(current => current.map(o => o.id === updatedOrder.id ? updatedOrder : o));
      if (selectedOrder?.id === updatedOrder.id) setSelectedOrder(updatedOrder);
    };
    socket.on("new_order", handleNewOrder);
    socket.on("order_status_updated", handleStatusUpdate);
    return () => {
      socket.off("new_order", handleNewOrder);
      socket.off("order_status_updated", handleStatusUpdate);
    };
  }, [socket, selectedOrder]);

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    if (newOrderIds.has(order.id)) {
      const updatedSet = new Set(newOrderIds);
      updatedSet.delete(order.id);
      setNewOrderIds(updatedSet);
    }
  };
  
  const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
    try {
      await OrderService.updateOrderStatus(orderId, status);
      toast.success("Status do pedido atualizado!");
      if (status === "DELIVERED" || status === "CANCELED" || status === "RETURNED") {
        setOrders(prev => prev.filter(o => o.id !== orderId));
        setSelectedOrder(null);
      }
    } catch (error) {
      toast.error("Erro ao atualizar status do pedido.");
    }
  };

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
        const scrollAmount = direction === 'left' ? -300 : 300;
        scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col h-full gap-6 overflow-hidden">
      <div className="border-b pb-4">
        <h2 className="text-xl font-bold mb-4">Pedidos Ativos ({activeOrders.length})</h2>
        <div className="relative flex items-center">
            {canScrollLeft && <Button variant="outline" size="icon" className="absolute left-0 z-10 rounded-full h-8 w-8 shadow-md" onClick={() => handleScroll('left')}><ChevronLeft className="h-4 w-4" /></Button>}
            <div ref={scrollRef} className="flex gap-4 overflow-x-auto py-4 scroll-smooth scrollbar-hide">
            {activeOrders.length > 0 ? (
                activeOrders.map(order => {
                const config = getStatusConfig(order.status);
                const isNew = newOrderIds.has(order.id);
                return (
                    <div key={order.id} onClick={() => handleSelectOrder(order)} className={cn("p-3 border-2 rounded-lg cursor-pointer w-64 flex-shrink-0 transition-all", config.bgClass, config.darkBgClass, isNew && "animate-pulse ring-4 ring-green-500", selectedOrder?.id === order.id && "ring-4 ring-primary shadow-md")}>
                    <div className="flex justify-between items-center">
                        <p className={cn("font-bold", config.textClass, config.darkTextClass)}>{order.customerName}</p>
                        <Badge className="bg-white/80 text-black shadow">{config.label}</Badge>
                    </div>
                    <p className={cn("text-sm", config.textClass, config.darkTextClass)}>#{order.dailyOrderNumber}</p>
                    <p className={cn("text-xs mt-2", config.textClass, config.darkTextClass)}>{new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                );
                })
            ) : (
                <p className="p-4 text-center text-muted-foreground w-full">Nenhum pedido ativo.</p>
            )}
            </div>
            {canScrollRight && <Button variant="outline" size="icon" className="absolute right-0 z-10 rounded-full h-8 w-8 shadow-md" onClick={() => handleScroll('right')}><ChevronRight className="h-4 w-4" /></Button>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow overflow-hidden">
        <div className="lg:col-span-2 border rounded-lg bg-muted/20 flex items-center justify-center h-full p-4">
            <p className="text-muted-foreground">Área do chat com o cliente (em breve)</p>
        </div>
        
        <div className="lg:col-span-1 overflow-y-auto pr-2 scrollbar-hide">
          {selectedOrder ? (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Pedido #{selectedOrder.dailyOrderNumber || selectedOrder.id.substring(0, 4)}</CardTitle>
                    <CardDescription>De: {selectedOrder.customerName}</CardDescription>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                      <Badge className="text-md">{getStatusConfig(selectedOrder.status).label}</Badge>
                      <OrderTimer order={selectedOrder} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-6 text-sm">
                  <p className="flex items-center gap-2"><Truck className="h-4 w-4 text-muted-foreground" /><strong>{formatDeliveryType(selectedOrder.deliveryType)}</strong></p>
                  <p><strong>Telefone:</strong> {selectedOrder.customerPhone}</p>
                  {selectedOrder.deliveryType === 'DELIVERY' && <p><strong>Endereço:</strong> {selectedOrder.deliveryAddress}</p>}
                  <p className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-muted-foreground" /><strong>Pagamento:</strong> {formatPaymentMethod(selectedOrder.paymentMethod)}</p>
                  {selectedOrder.paymentMethod === 'dinheiro' && selectedOrder.changeFor && selectedOrder.changeFor > selectedOrder.total && (<p className="flex items-center gap-2 pl-6"><Coins className="h-4 w-4 text-muted-foreground" /><strong>Troco para:</strong> {formatCurrency(selectedOrder.changeFor)}</p>)}
                  {selectedOrder.notes && (<Alert variant="destructive" className="mt-4!"><Terminal className="h-4 w-4" /><AlertTitle>Atenção:</AlertTitle><AlertDescription>{selectedOrder.notes}</AlertDescription></Alert>)}
                </div>
                <Table>
                  <TableHeader><TableRow><TableHead>Item</TableHead><TableHead className="text-center">Qtd</TableHead><TableHead className="text-right">Total</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {selectedOrder.items.map((item) => (
                      <React.Fragment key={item.id}>
                        <TableRow><TableCell className="font-semibold">{item.product.name}</TableCell><TableCell className="text-center">{item.quantity}</TableCell><TableCell className="text-right">{formatCurrency(item.price * item.quantity)}</TableCell></TableRow>
                        {item.notes && (<TableRow className="bg-amber-50 dark:bg-amber-900/20"><TableCell colSpan={3} className="py-2 pl-8 text-sm italic"><span className="font-semibold">Obs:</span> {item.notes}</TableCell></TableRow>)}
                        {item.addons && item.addons.map(addonItem => (<TableRow key={addonItem.id} className="text-sm"><TableCell className="pl-8 text-muted-foreground">↳ {addonItem.addon.name}</TableCell><TableCell className="text-center text-muted-foreground">{addonItem.quantity}</TableCell><TableCell className="text-right text-muted-foreground">+ {formatCurrency(addonItem.price * addonItem.quantity)}</TableCell></TableRow>))}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-4 pt-4 border-t space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground"><p>Subtotal</p><p>{formatCurrency(selectedOrder.total - (selectedOrder.deliveryFee || 0) + (selectedOrder.discountAmount || 0))}</p></div>
                  {selectedOrder.discountAmount && selectedOrder.discountAmount > 0 && (<div className="flex justify-between text-sm text-green-600"><p>Desconto</p><p>- {formatCurrency(selectedOrder.discountAmount)}</p></div>)}
                  {selectedOrder.deliveryType === 'DELIVERY' && (<div className="flex justify-between text-sm text-muted-foreground"><p>Taxa de Entrega</p><p>{formatCurrency(selectedOrder.deliveryFee || 0)}</p></div>)}
                  <div className="flex justify-between text-lg font-bold"><p>Total do Pedido</p><p>{formatCurrency(selectedOrder.total)}</p></div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2">
                {selectedOrder.status === 'PENDING' && (<><Button variant="outline" size="sm" onClick={() => handleStatusUpdate(selectedOrder.id, 'CANCELED')}>Cancelar</Button><Button size="sm" onClick={() => handleStatusUpdate(selectedOrder.id, 'PREPARING')}>Aceitar Pedido</Button></>)}
                {selectedOrder.status === 'PREPARING' && (<Button size="sm" onClick={() => handleStatusUpdate(selectedOrder.id, 'OUT_FOR_DELIVERY')}>{selectedOrder.deliveryType === 'PICKUP' ? 'Pronto para Retirada' : 'Saiu para Entrega'}</Button>)}
                {selectedOrder.status === 'OUT_FOR_DELIVERY' && (<>{selectedOrder.deliveryType === 'PICKUP' ? (<><Button variant="outline" size="sm" onClick={() => handleStatusUpdate(selectedOrder.id, 'CANCELED')}>Cancelar</Button><Button size="sm" onClick={() => handleStatusUpdate(selectedOrder.id, 'DELIVERED')}>Cliente Retirou</Button></>) : (<><Button variant="outline" size="sm" onClick={() => handleStatusUpdate(selectedOrder.id, 'RETURNED')}>Devolvido</Button><Button size="sm" onClick={() => handleStatusUpdate(selectedOrder.id, 'DELIVERED')}>Entregue</Button></>)}</>)}
              </CardFooter>
            </Card>
          ) : (
            <div className="flex h-full items-center justify-center border rounded-lg bg-muted/20"><p className="text-muted-foreground">Selecione um pedido para ver os detalhes</p></div>
          )}
        </div>
      </div>
    </div>
  );
}