import { Controller, Get, Render } from '@nestjs/common';

/**
 * Controller responsible for serving franchise-related HTML pages.
 */
@Controller('franchise')
export class FranchiseController {
  /**
   * Handles GET /franchise/calculator and renders the franchise profit calculator page.
   * The calculator allows potential franchisees to estimate their annual profit
   * based on expected customers, store size, and rental cost.
   */
  @Get('calculator')
  @Render('franchise-calculator')
  calculator(): void {}
}
