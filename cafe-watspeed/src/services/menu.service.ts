import { Injectable } from '@nestjs/common';
import { MenuItemDao } from '../daos/menu-item.dao';
import { MenuMapper } from '../mappers/menu.mapper';
import { MenuResponseDto } from '../messages/responses/menu.response';
import PDFDocument from 'pdfkit';
import { Response } from 'express';

/**
 * Service responsible for menu operations.
 */
@Injectable()
export class MenuService {
  constructor(private readonly menuDao: MenuItemDao) {}

  /**
   * Retrieves all menu items and maps them to the response DTO.
   * @returns A DTO containing the full list of available coffee items with type, size, and price.
   */
  async getMenuItems(): Promise<MenuResponseDto> {
    const raw = await this.menuDao.findAll();
    const domain = MenuMapper.toDomain(raw);
    return MenuMapper.toResponse(domain);
  }

  /**
   * Generates a PDF document listing all menu items and streams it to the response.
   * Sets the appropriate headers for a file download before piping the PDF stream.
   * @param res - The Express response object used to stream the PDF.
   */
  async generateMenuPdf(res: Response): Promise<void> {
    const items = await this.menuDao.findAll();

    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Cafe-Menu.pdf"');

    doc.pipe(res);

    doc.fontSize(20).text('Café WatSPEED Menu', { align: 'center' });
    doc.moveDown();

    items.forEach((item) => {
      doc.fontSize(14).text(`${item.type} (${item.size}) - $${Number(item.price).toFixed(2)}`);
    });

    doc.end();
  }
}
