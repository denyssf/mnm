import { OrderService } from '../order-service';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { OrderMap } from './order-map'; // Importa o novo componente

interface OrderDetailsPageProps {
  params: {
    id: string;
  };
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const order = await OrderService.getOrderById(params.id);

  if (!order) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold">Pedido não encontrado</h1>
      </div>
    );
  }

  const formattedDate = new Date(order.createdAt).toLocaleString("pt-BR", {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const formattedTotalPrice = new Intl.NumberFormat("pt-BR", {
    style: "currency", currency: "BRL"
  }).format(Number(order.total));

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-3xl font-bold">Pedido #{order.id.substring(0, 7)}</h1>
            <p className="text-muted-foreground">{formattedDate}</p>
        </div>
        <Badge className="text-lg">{order.status}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Itens do Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead className="text-center">Qtd.</TableHead>
                    <TableHead className="text-right">Preço Unit.</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map(item => (
                    <TableRow key={item.id}>
                      <TableCell>{item.product.name}</TableCell>
                      <TableCell className="text-center">{item.quantity}</TableCell>
                      <TableCell className="text-right">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(item.price))}</TableCell>
                      <TableCell className="text-right">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(item.price) * item.quantity)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Detalhes do Cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <p className="font-semibold">Nome</p>
                    <p className="text-muted-foreground">{order.customerName}</p>
                </div>
                <div>
                    <p className="font-semibold">Telefone</p>
                    <p className="text-muted-foreground">{order.customerPhone}</p>
                </div>
                <div>
                    <p className="font-semibold">Endereço de Entrega</p>
                    <p className="text-muted-foreground">{order.deliveryAddress}</p>
                </div>
                <div className="border-t pt-4">
                    <p className="font-semibold text-lg flex justify-between">
                        <span>Total</span>
                        <span>{formattedTotalPrice}</span>
                    </p>
                </div>
            </CardContent>
          </Card>
          
          {/* MAPA ADICIONADO AQUI */}
          <Card>
            <CardHeader>
              <CardTitle>Localização da Entrega</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
                <OrderMap address={order.deliveryAddress} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}