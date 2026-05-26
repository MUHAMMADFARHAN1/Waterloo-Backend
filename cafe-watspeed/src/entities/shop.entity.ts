import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { TableEntity } from './table.entity';

@Entity('shops')
export class ShopEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @OneToMany(() => TableEntity, (table) => table.shop)
  tables!: TableEntity[];
}
