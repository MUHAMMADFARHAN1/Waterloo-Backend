import { Reservation } from './reservation';
import { ReservationStatus } from './enum/reservation-status.enum';

describe('Reservation Domain', () => {
  it('should be defined', () => {
    expect(
      new Reservation(1, 1, 1, 'John', new Date().toISOString(), ReservationStatus.CONFIRMED),
    ).toBeDefined();
  });
});
