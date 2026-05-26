import { Controller, Get, Render } from '@nestjs/common';

/**
 * Main application controller responsible for handling root route and other general routes.
 */
@Controller()
export class AppController {
  /**
   * Handles GET requests to the root route and renders the index page.
   */
  @Get()
  @Render('index')
  root(): void {}
}
