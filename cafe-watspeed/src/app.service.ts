import { Injectable } from '@nestjs/common';

/**
 * Main application service responsible for providing general application functionalities such as health checks.
 */
@Injectable()
export class AppService {
  /**
   * Returns application status
   * @returns A string indicating the health status of the application
   */
  getHealth(): string {
    return 'Cafe Watspeed API is running';
  }
}
