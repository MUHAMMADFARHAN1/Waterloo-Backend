import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';

@Entity('menu_items')
export class MenuItemEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 50 })
  type!: CoffeeType;

  @Column({ type: 'varchar', length: 50 })
  size!: CoffeeSize;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  price!: number;
}
