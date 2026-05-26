import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuService } from '../../services/menu.service';
import { MenuController } from './menu.controller';
import { MenuItemDao } from '../../daos/menu-item.dao';
import { MenuItemEntity } from '../../entities/menu-item.entity';

/**
 * Module responsible for menu functionality.
 */
@Module({
  imports: [TypeOrmModule.forFeature([MenuItemEntity])],
  controllers: [MenuController],
  providers: [MenuService, MenuItemDao],
  exports: [MenuService],
})
export class MenuModule {}
