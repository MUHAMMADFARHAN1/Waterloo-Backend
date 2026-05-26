import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ShopEntity } from './shop.entity';

@Entity('tables')
export class TableEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', name: 'shop_id' })
  shopId!: number;

  @ManyToOne(() => ShopEntity, (shop) => shop.tables)
  @JoinColumn({ name: 'shop_id' })
  shop!: ShopEntity;

  @Column({ type: 'int' })
  capacity!: number;
}
