import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { StoreStatusGateway } from '../modules/store-status/store-status.gateway';
import { ShopDao } from '../daos/shop.dao';

/**
 * Store status type: 'quiet' (0-2 transactions), 'normal' (3-5), or 'busy' (6+).
 */
type StoreStatus = 'quiet' | 'normal' | 'busy';

/**
 * Transaction data from the cash register API.
 */
interface Transaction {
  time: number;
  amount: number;
}

/**
 * Response payload from the cash register API's /transactions endpoint.
 */
interface CashRegisterResponse {
  transactions: Transaction[];
}

/**
 * Service for polling the cash register API and broadcasting store busyness status.
 * Fetches transaction counts from the external cash-register service at a configurable
 * interval (default 10 s, override with POLLING_INTERVAL_MS env var), determines store
 * status (quiet/normal/busy), and broadcasts updates to connected WebSocket clients.
 * Retries failed API calls with exponential backoff and jitter before broadcasting an error.
 * The cash-register URL can be overridden with the CASH_REGISTER_URL env var.
 */
@Injectable()
export class StoreStatusService implements OnModuleInit, OnModuleDestroy {
  private readonly cashRegisterApi =
    process.env.CASH_REGISTER_URL ?? 'http://localhost:3001/transactions';
  private readonly pollingIntervalMs = Number(process.env.POLLING_INTERVAL_MS ?? 10000);
  private readonly maxRetries = 3;
  private startupTimer?: NodeJS.Timeout;
  private pollingTimer?: NodeJS.Timeout;

  constructor(
    private readonly httpService: HttpService,
    private readonly gateway: StoreStatusGateway,
    private readonly shopDao: ShopDao,
  ) {}

  /**
   * Initializes the polling service on module startup.
   * Starts polling after a brief delay to allow all dependencies to be ready.
   */
  onModuleInit() {
    console.log('Store status polling service starting...');
    this.startupTimer = setTimeout(() => {
      void this.pollStores();
      this.pollingTimer = setInterval(() => {
        void this.pollStores();
      }, this.pollingIntervalMs);
      this.pollingTimer.unref();
    }, 500);

    this.startupTimer.unref();
  }

  /**
   * Cleans up timers on module destruction.
   */
  onModuleDestroy() {
    if (this.startupTimer) {
      clearTimeout(this.startupTimer);
    }
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer);
    }
  }

  /**
   * Resolves after the given number of milliseconds.
   * Protected so tests can spy on it to avoid real delays.
   * @param ms - Duration to wait in milliseconds.
   */
  protected sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Fetches transaction count for a store from the cash register API.
   * @param storeId - The store identifier (e.g., 'store_1').
   * @returns Store status and transaction count for the last 10 minutes.
   */
  async getStatusForStore(
    storeId: string,
  ): Promise<{ status: StoreStatus; transactionCount: number }> {
    const now = Date.now();
    const tenMinutesAgo = now - 10 * 60 * 1000;

    const response = await firstValueFrom(
      this.httpService.get<CashRegisterResponse>(this.cashRegisterApi, {
        params: {
          storeId,
          startTime: tenMinutesAgo,
          endTime: now,
        },
      }),
    );

    const transactionCount = response.data.transactions.length;
    const status = this.determineStatus(transactionCount);
    return { status, transactionCount };
  }

  /**
   * Fetches store status with exponential backoff and jitter on failure.
   * Waits 1 s, then 2 s between attempts (plus up to 1 s random jitter each time).
   * @param storeId - The store identifier (e.g., 'store_1').
   * @returns Store status and transaction count on success.
   * @throws The last error if all attempts fail.
   */
  private async fetchWithRetry(
    storeId: string,
  ): Promise<{ status: StoreStatus; transactionCount: number }> {
    let lastError: unknown;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        return await this.getStatusForStore(storeId);
      } catch (error) {
        lastError = error;
        if (attempt < this.maxRetries - 1) {
          const backoffMs = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
          const jitterMs = Math.random() * 1000;
          console.warn(
            `Retry ${attempt + 1}/${this.maxRetries - 1} for ${storeId} in ${Math.round(backoffMs + jitterMs)}ms`,
          );
          await this.sleep(backoffMs + jitterMs);
        }
      }
    }

    throw lastError;
  }

  /**
   * Polls all shops from the database and broadcasts their current status.
   * Handles both API failures and database access errors gracefully.
   */
  async pollStores(): Promise<void> {
    try {
      const shops = await this.shopDao.findAll();
      console.log(`Found ${shops.length} shops to poll`);

      const defaultStores = [{ storeId: 'store_1' }, { storeId: 'store_2' }];
      const storesToPoll =
        shops.length > 0 ? shops.map((shop) => ({ storeId: `store_${shop.id}` })) : defaultStores;

      for (const { storeId } of storesToPoll) {
        console.log(`Polling cash register for ${storeId}...`);
        try {
          const { status, transactionCount } = await this.fetchWithRetry(storeId);
          console.log(
            `Broadcasting status for ${storeId}: ${status} (${transactionCount} transactions)`,
          );
          this.gateway.broadcastStoreStatus(storeId, status, transactionCount);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          console.error(
            `Failed to poll cash register for ${storeId} after ${this.maxRetries} attempts:`,
            message,
          );
          this.gateway.broadcastApiError(
            storeId,
            'Cash register service is unavailable. Retrying in 10 seconds...',
          );
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Failed to fetch shops from database:', message);
    }
  }

  /**
   * Determines store status based on transaction count.
   * @param transactionCount - Number of transactions in the polling period.
   * @returns Store status: 'busy' (>5), 'normal' (3-5), or 'quiet' (0-2).
   */
  determineStatus(transactionCount: number): StoreStatus {
    if (transactionCount > 5) {
      return 'busy';
    }
    if (transactionCount > 2) {
      return 'normal';
    }
    return 'quiet';
  }
}
