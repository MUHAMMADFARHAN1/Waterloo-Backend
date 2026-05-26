import { Reservation } from '../domain/reservation';
import { ReservationStatus } from '../domain/enum/reservation-status.enum';
import { CreateReservationRequestDto } from '../messages/requests/create-reservation.request.dto';
import { ReservationResponseDto } from '../messages/responses/reservation.response';
import { ReservationEntity } from '../entities/reservation.entity';

/**
 * Mapper for converting between reservation request, domain, entity, and response representations.
 */
export class ReservationMapper {
  /**
   * Converts a create-reservation request DTO into a {@link Reservation} domain object.
   * @param dto - The incoming create-reservation request.
   * @param id - The reservation ID (defaults to 0 for new reservations).
   * @returns A new {@link Reservation} domain object with CONFIRMED status.
   */
  static toDomain(dto: CreateReservationRequestDto, id = 0): Reservation {
    return new Reservation(
      id,
      dto.shopId,
      dto.tableId,
      dto.customerName,
      dto.reservationTime,
      ReservationStatus.CONFIRMED,
    );
  }

  /**
   * Converts a {@link Reservation} domain object into a response DTO.
   * @param reservation - The reservation domain object.
   * @returns A {@link ReservationResponseDto} for the client.
   */
  static toResponse(reservation: Reservation): ReservationResponseDto {
    return {
      id: reservation.id,
      shopId: reservation.shopId,
      tableId: reservation.tableId,
      customerName: reservation.customerName,
      reservationTime: reservation.reservationTime,
      status: reservation.status,
    };
  }

  /**
   * Converts a {@link Reservation} domain object into a flat entity for persistence.
   * @param reservation - The reservation domain object.
   * @returns A {@link ReservationEntity} suitable for DAO storage.
   */
  static toEntity(reservation: Reservation): Partial<ReservationEntity> {
    return {
      id: reservation.id,
      shopId: reservation.shopId,
      tableId: reservation.tableId,
      customerName: reservation.customerName,
      reservationTime: reservation.reservationTime,
      status: reservation.status,
    };
  }

  /**
   * Reconstructs a {@link Reservation} domain object from a persistence entity.
   * @param entity - The reservation entity from the DAO.
   * @returns A hydrated {@link Reservation} domain object.
   */
  static fromEntity(entity: ReservationEntity): Reservation {
    return new Reservation(
      entity.id,
      entity.shopId,
      entity.tableId,
      entity.customerName,
      entity.reservationTime,
      entity.status as ReservationStatus,
    );
  }
}
