import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { OrderItemEntity } from './order-item.entity';
import { ShopEntity } from './shop.entity';

/**
 * Persistence entity for the `orders` table.
 */
@Entity('orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  /** Scheduled pickup time in HH:mm format. */
  @Column({ type: 'varchar', length: 10, name: 'pickup_time' })
  pickupTime!: string;

  /** Current order status (ORDERED | PREPARING | READY | CANCELLED). */
  @Column({ type: 'varchar', length: 20, default: 'ORDERED' })
  status!: string;

  /** Timestamp of when the order was placed. Set by the database; never written by the application. */
  @Column({ type: 'timestamptz', name: 'created_at', insert: false, update: false })
  createdAt!: Date;

  /** FK to the shop where this order was placed. NULL for orders predating this column. */
  @Column({ type: 'int', name: 'shop_id', nullable: true })
  shopId!: number | null;

  @ManyToOne(() => ShopEntity, { nullable: true, eager: false })
  @JoinColumn({ name: 'shop_id' })
  shop?: ShopEntity;

  @OneToMany(() => OrderItemEntity, (item) => item.order)
  items!: OrderItemEntity[];
}
