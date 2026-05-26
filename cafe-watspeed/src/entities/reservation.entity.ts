import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('reservations')
export class ReservationEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', name: 'shop_id' })
  shopId!: number;

  @Column({ type: 'int', name: 'table_id' })
  tableId!: number;

  @Column({ type: 'varchar', length: 100, name: 'customer_name' })
  customerName!: string;

  @Column({ type: 'varchar', length: 30, name: 'reservation_time' })
  reservationTime!: string;

  @Column({ type: 'varchar', length: 20, default: 'CONFIRMED' })
  status!: string;
}
