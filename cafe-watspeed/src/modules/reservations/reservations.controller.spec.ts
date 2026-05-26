import { ReservationsController } from './reservations.controller';
import { ReservationService } from '../../services/reservation.service';

// Note: branch coverage for reservations.controller.ts does not currently reach 100% — TypeScript compiles
// NestJS decorators (@Controller, @Post, etc.) into __decorate() helpers that Istanbul counts as uncovered branches.
describe('ReservationsController', () => {
  let controller: ReservationsController;
  let service: jest.Mocked<ReservationService>;

  beforeEach(() => {
    service = {
      reserveTable: jest.fn(),
      cancelReservation: jest.fn(),
    } as any;

    controller = new ReservationsController(service);
  });

  it('should reserve table', () => {
    const dto: any = {};
    const response = { id: 1 };

    service.reserveTable.mockReturnValue(response as any);

    const result = controller.reserveTable(dto);

    expect(service.reserveTable).toHaveBeenCalledWith(dto);
    expect(result).toBe(response);
  });

  it('should cancel reservation', () => {
    const response = { id: 1 };

    service.cancelReservation.mockReturnValue(response as any);

    const result = controller.cancelReservation(1, { reason: 'test' });

    expect(service.cancelReservation).toHaveBeenCalledWith(1, { reason: 'test' });
    expect(result).toBe(response);
  });
});
