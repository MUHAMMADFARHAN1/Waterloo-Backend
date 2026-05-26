import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

/**
 * Store status type: 'quiet' (0-2 transactions), 'normal' (3-5), or 'busy' (6+).
 */
type StoreStatus = 'quiet' | 'normal' | 'busy';

/**
 * WebSocket gateway for broadcasting store busyness status to connected clients.
 * Manages socket connections, client subscriptions to store status updates, and broadcasts.
 */
@WebSocketGateway({ cors: true })
export class StoreStatusGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  private server!: Server;

  /**
   * Lifecycle hook called when the WebSocket gateway is initialized.
   */
  afterInit(): void {
    console.log('StoreStatus gateway initialized');
  }

  /**
   * Handles client connection to the WebSocket server.
   * @param client - The connected client socket.
   */
  handleConnection(client: Socket): void {
    console.log(`Client connected: ${client.id}`);
  }

  /**
   * Handles client disconnection from the WebSocket server.
   * @param client - The disconnected client socket.
   */
  handleDisconnect(client: Socket): void {
    console.log(`Client disconnected: ${client.id}`);
  }

  /**
   * Handles client subscription to store status updates.
   * Joins the client to a store-specific room and emits initial status.
   * @param client - The subscribing client socket.
   * @param data - Contains the `storeId` to subscribe to.
   */
  @SubscribeMessage('subscribeToStoreStatus')
  handleSubscribeToStoreStatus(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { storeId: string },
  ): void {
    const room = `store-${data.storeId}`;
    void client.join(room);
    client.emit('storeStatusUpdate', {
      storeId: data.storeId,
      status: 'quiet' as StoreStatus,
      transactionCount: 0,
    });
    console.log(`Client ${client.id} subscribed to ${room}`);
  }

  /**
   * Broadcasts store status update to all clients subscribed to a specific store.
   * @param storeId - The store identifier (e.g., 'store_A').
   * @param status - The current store status.
   * @param transactionCount - Number of transactions in the polling period.
   */
  broadcastStoreStatus(storeId: string, status: StoreStatus, transactionCount: number): void {
    this.server.to(`store-${storeId}`).emit('storeStatusUpdate', {
      storeId,
      status,
      transactionCount,
    });
  }

  /**
   * Broadcasts an API error to all clients subscribed to a specific store.
   * @param storeId - The store identifier (e.g., 'store_A').
   * @param error - The error message to broadcast.
   */
  broadcastApiError(storeId: string, error: string): void {
    this.server.to(`store-${storeId}`).emit('storeStatusError', {
      storeId,
      error,
    });
  }
}
