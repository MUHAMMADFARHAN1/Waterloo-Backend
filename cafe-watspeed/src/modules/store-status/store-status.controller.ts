import { Controller, Get, Render } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ShopDao } from '../../daos/shop.dao';

/**
 * Controller for the store status busyness indicator page.
 * Renders a real-time dashboard showing the current status of each store.
 */
@ApiTags('Store Status')
@Controller()
export class StoreStatusController {
  constructor(private readonly shopDao: ShopDao) {}

  /**
   * Renders the store status page with all shops from the database.
   * Derives each store ID from the shop's numeric ID (e.g., shop 1 → store_1).
   * Falls back to default shop names if no shops exist in the database.
   * @returns Object with shops array containing storeId and name for each shop.
   */
  @Get('store-status')
  @Render('store-status')
  @ApiOperation({
    summary: 'Renders the store busyness indicator page',
    description:
      'Returns an HTML page that streams real-time busyness status (quiet/normal/busy) ' +
      'for each café via WebSocket. Status is based on cash-register transaction counts ' +
      'over the last 10 minutes.',
  })
  @ApiResponse({ status: 200, description: 'Store busyness indicator HTML page rendered' })
  async statusPage() {
    const shops = await this.shopDao.findAll();
    const statusShops = shops.map((shop) => ({
      storeId: `store_${shop.id}`,
      name: shop.name,
    }));

    const defaultNames = [
      { storeId: 'store_1', name: 'Café A' },
      { storeId: 'store_2', name: 'Café B' },
    ];

    return {
      shops: statusShops.length > 0 ? statusShops : defaultNames,
    };
  }
}
