import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReservationDao } from './reservation.dao';
import { ReservationEntity } from '../entities/reservation.entity';
import { ReservationStatus } from '../domain/enum/reservation-status.enum';

describe('ReservationDao', () => {
  let dao: ReservationDao;
  let repo: jest.Mocked<Repository<ReservationEntity>>;

  beforeEach(async () => {
    const mockRepo = {
      findOneBy: jest.fn(),
      findOneByOrFail: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationDao,
        { provide: getRepositoryToken(ReservationEntity), useValue: mockRepo },
      ],
    }).compile();

    dao = module.get<ReservationDao>(ReservationDao);
    repo = module.get(getRepositoryToken(ReservationEntity));
  });

  it('should be defined', () => {
    expect(dao).toBeDefined();
  });

  it('should save a new reservation', async () => {
    const dbEntity = {
      id: 1,
      shopId: 1,
      tableId: 1,
      customerName: 'John Doe',
      reservationTime: '2026-03-28T18:00:00.000Z',
      status: 'CONFIRMED',
    };
    repo.create.mockReturnValue(dbEntity as ReservationEntity);
    repo.save.mockResolvedValue(dbEntity as ReservationEntity);

    const saved = await dao.save(0, {
      id: 0,
      shopId: 1,
      tableId: 1,
      customerName: 'John Doe',
      reservationTime: '2026-03-28T18:00:00.000Z',
      status: ReservationStatus.CONFIRMED,
    });

    expect(saved.id).toBe(1);
    expect(repo.create).toHaveBeenCalled();
  });

  it('should find a reservation by id', async () => {
    const dbEntity = {
      id: 1,
      shopId: 1,
      tableId: 1,
      customerName: 'John Doe',
      reservationTime: '2026-03-28T18:00:00.000Z',
      status: 'CONFIRMED',
    };
    repo.findOneBy.mockResolvedValue(dbEntity as ReservationEntity);

    const result = await dao.find(1);

    expect(result).toBeDefined();
    expect(result?.customerName).toBe('John Doe');
  });

  it('should return undefined when reservation not found', async () => {
    repo.findOneBy.mockResolvedValue(null);

    const result = await dao.find(999);

    expect(result).toBeUndefined();
  });

  it('should return undefined if reservation not found', async () => {
    repo.findOneBy.mockResolvedValue(undefined);
    const reservation = await dao.find(999);
    expect(reservation).toBeUndefined();
  });

  it('should return all reservations', async () => {
    const entities = [
      {
        id: 1,
        shopId: 1,
        tableId: 1,
        customerName: 'John',
        reservationTime: '2026-03-28T18:00:00.000Z',
        status: 'CONFIRMED',
      },
    ];
    repo.find.mockResolvedValue(entities as ReservationEntity[]);

    const result = await dao.findAll();

    expect(result.length).toBe(1);
  });

  it('should update a reservation', async () => {
    const updatedEntity = {
      id: 1,
      shopId: 2,
      tableId: 2,
      customerName: 'Jane Doe',
      reservationTime: '2026-03-29T19:00:00.000Z',
      status: ReservationStatus.CANCELLED,
    };
    repo.update.mockResolvedValue({} as any);
    repo.findOneByOrFail.mockResolvedValue(updatedEntity as ReservationEntity);

    const result = await dao.save(1, {
      shopId: 2,
      tableId: 2,
      customerName: 'Jane Doe',
      reservationTime: '2026-03-29T19:00:00.000Z',
      status: ReservationStatus.CANCELLED,
    });

    expect(result.customerName).toBe('Jane Doe');
    expect(repo.update).toHaveBeenCalled();
  });

  it('should delete a reservation', async () => {
    repo.delete.mockResolvedValue({} as any);

    await dao.delete(1);

    expect(repo.delete).toHaveBeenCalledWith(1);
  });
});
