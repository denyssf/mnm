import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Cliente conectado: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado: ${client.id}`);
  }

  sendNewOrder(order: any) {
    this.server.emit('new_order', order);
  }

  sendPrintOrder(order: any) {
    this.server.emit('print_order', order);
  }

  // MÉTODO ADICIONADO AQUI
  sendOrderStatusUpdate(order: any) {
    this.server.emit('order_status_updated', order);
  }
}