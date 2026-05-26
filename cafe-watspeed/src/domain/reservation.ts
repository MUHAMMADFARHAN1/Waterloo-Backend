import { ReservationStatus } from '@domain/enum/reservation-status.enum';

/**
 * Represents a table reservation in the Café WatSPEED system.
 *
 * Customers reserve whole tables, not individual seats.
 * Reservations can be made up to one week in advance.
 * The current reservation status (e.g., pending, confirmed, cancelled).
 */
export class Reservation {
  id: number;
  shopId: number;
  tableId: number;
  customerName: string;
  reservationTime: string;
  status: ReservationStatus;

  constructor(
    id: number,
    shopId: number,
    tableId: number,
    customerName: string,
    reservationTime: string,
    status: ReservationStatus,
  ) {
    this.id = id;
    this.shopId = shopId;
    this.tableId = tableId;
    this.customerName = customerName;
    this.reservationTime = reservationTime;
    this.status = status;
  }
}
