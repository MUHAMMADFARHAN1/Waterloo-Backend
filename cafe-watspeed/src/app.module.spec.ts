import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { AuthService } from './modules/auth/auth.service';
import { FranchiseModule } from './modules/franchise/franchise.module';
import { FranchiseController } from './modules/franchise/franchise.controller';
import { OrderModule } from './modules/order/order.module';
import { MenuModule } from './modules/menu/menu.module';
import { ReservationModule } from './modules/reservations/reservations.module';
import { UserEntity } from './entities/user.entity';
import { ShopEntity } from './entities/shop.entity';
import { TableEntity } from './entities/table.entity';
import { MenuItemEntity } from './entities/menu-item.entity';
import { OrderEntity } from './entities/order.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { ReservationEntity } from './entities/reservation.entity';

const mockRepository = () => ({
  find: jest.fn(),
  findBy: jest.fn(),
  findOneBy: jest.fn(),
  findOneByOrFail: jest.fn(),
  save: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
});

describe('AppModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [AuthModule, OrderModule, MenuModule, ReservationModule, FranchiseModule],
      controllers: [AppController],
      providers: [AppService],
    })
      .overrideProvider(getRepositoryToken(UserEntity))
      .useValue(mockRepository())
      .overrideProvider(getRepositoryToken(ShopEntity))
      .useValue(mockRepository())
      .overrideProvider(getRepositoryToken(TableEntity))
      .useValue(mockRepository())
      .overrideProvider(getRepositoryToken(MenuItemEntity))
      .useValue(mockRepository())
      .overrideProvider(getRepositoryToken(OrderEntity))
      .useValue(mockRepository())
      .overrideProvider(getRepositoryToken(OrderItemEntity))
      .useValue(mockRepository())
      .overrideProvider(getRepositoryToken(ReservationEntity))
      .useValue(mockRepository())
      .compile();
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide AppService', () => {
    const appService = module.get<AppService>(AppService);
    expect(appService).toBeDefined();
  });

  it('should provide AuthService from imported AuthModule', () => {
    const authService = module.get<AuthService>(AuthService);
    expect(authService).toBeDefined();
  });

  it('should provide FranchiseController from imported FranchiseModule', () => {
    const franchiseController = module.get<FranchiseController>(FranchiseController);
    expect(franchiseController).toBeDefined();
  });

  it('should provide UserEntity repository', () => {
    // This will trigger the TypeORM forRootAsync factory logic
    const repo = module.get(getRepositoryToken(UserEntity));
    expect(repo).toBeDefined();
  });
});
