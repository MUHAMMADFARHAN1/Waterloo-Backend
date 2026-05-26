/**
 * Represents a table in the Café WatSPEED.
 *
 * Shop 1:
 * - Tables 1–3: 4 seats
 * - Tables 4–6: 6 seats
 *
 * Shop 2:
 * - 10 tables, each seating 4 people
 */
export class Table {
  id: number;
  capacity: 4 | 6;
  isReserved: boolean;

  constructor(id: number, capacity: 4 | 6) {
    this.id = id;
    this.capacity = capacity;
    this.isReserved = false;
  }
}
