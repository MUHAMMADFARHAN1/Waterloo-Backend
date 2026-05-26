import { Controller, Get, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MenuService } from '../../services/menu.service';
import { MenuResponseDto } from '../../messages/responses/menu.response';
import type { Response } from 'express';

/**
 * Controller for menu-related endpoints.
 * Provides access to menu item listings and PDF menu downloads.
 */
@ApiTags('Menu')
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  /**
   * Returns all available menu items.
   * @returns A DTO containing the list of coffee menu items.
   */
  @Get()
  @ApiOperation({
    summary: 'Get the coffee menu',
    description: 'Returns all available coffee menu items with type, size, and price.',
  })
  @ApiResponse({ status: 200, description: 'Returns available menu items', type: MenuResponseDto })
  getMenu(): Promise<MenuResponseDto> {
    return this.menuService.getMenuItems();
  }

  /**
   * Streams the café menu as a downloadable PDF file.
   * Sets Content-Type to application/pdf and Content-Disposition to attachment.
   */
  @Get('download')
  @ApiOperation({
    summary: 'Download the café menu as a PDF',
    description:
      'Generates a PDF document listing all available menu items and streams it as a file download.',
  })
  @ApiResponse({
    status: 200,
    description: 'PDF file download',
    content: { 'application/pdf': {} },
  })
  async getMenuPdf(@Res() res: Response) {
    return this.menuService.generateMenuPdf(res);
  }
}
