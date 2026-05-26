import { ReservationMapper } from './reservation.mapper';
import { CreateReservationRequestDto } from '../messages/requests/create-reservation.request.dto';
import { ReservationStatus } from '../domain/enum/reservation-status.enum';

describe('ReservationMapper', () => {
  it('should map DTO to domain object', () => {
    const dto: CreateReservationRequestDto = {
      shopId: 1,
      tableId: 2,
      customerName: 'John Doe',
      reservationTime: '2026-03-28T18:00:00.000Z',
    };

    const reservation = ReservationMapper.toDomain(dto);

    expect(reservation.id).toBe(0);
    expect(reservation.shopId).toBe(1);
    expect(reservation.tableId).toBe(2);
    expect(reservation.customerName).toBe('John Doe');
    expect(reservation.reservationTime).toBe(dto.reservationTime);
    expect(reservation.status).toBe(ReservationStatus.CONFIRMED);
  });

  it('should map domain to response DTO', () => {
    const dto: CreateReservationRequestDto = {
      shopId: 1,
      tableId: 2,
      customerName: 'Jane Doe',
      reservationTime: '2026-03-29T19:00:00.000Z',
    };

    const reservation = ReservationMapper.toDomain(dto, 1);
    const response = ReservationMapper.toResponse(reservation);

    expect(response).toEqual({
      id: 1,
      shopId: 1,
      tableId: 2,
      customerName: 'Jane Doe',
      reservationTime: dto.reservationTime,
      status: ReservationStatus.CONFIRMED,
    });
  });
});
