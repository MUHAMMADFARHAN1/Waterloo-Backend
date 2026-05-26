import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { OrderModule } from './modules/order/order.module';
import { MenuModule } from './modules/menu/menu.module';
import { ReservationModule } from './modules/reservations/reservations.module';
import { FranchiseModule } from './modules/franchise/franchise.module';
import { StoreStatusModule } from './modules/store-status/store-status.module';
import { UserEntity } from './entities/user.entity';
import { ShopEntity } from './entities/shop.entity';
import { TableEntity } from './entities/table.entity';
import { MenuItemEntity } from './entities/menu-item.entity';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { ReservationEntity } from './entities/reservation.entity';
import { FileModule } from './modules/file-upload/file-upload.module';

/**
 * Main application module that imports the modules and sets up the application controllers and providers.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_NAME', 'cafe_watspeed'),
        entities: [
          UserEntity,
          ShopEntity,
          TableEntity,
          MenuItemEntity,
          OrderEntity,
          OrderItemEntity,
          ReservationEntity,
        ],
        synchronize: false,
      }),
    }),
    AuthModule,
    OrderModule,
    MenuModule,
    ReservationModule,
    FranchiseModule,
    StoreStatusModule,
    FileModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
