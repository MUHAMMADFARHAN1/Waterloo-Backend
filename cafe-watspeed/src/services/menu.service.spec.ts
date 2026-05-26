import { MenuService } from './menu.service';
import { MenuItemDao } from '../daos/menu-item.dao';
import { MenuMapper } from '../mappers/menu.mapper';

jest.mock('pdfkit', () =>
  jest.fn().mockImplementation(() => ({
    pipe: jest.fn(),
    fontSize: jest.fn().mockReturnThis(),
    text: jest.fn().mockReturnThis(),
    moveDown: jest.fn().mockReturnThis(),
    end: jest.fn(),
  })),
);

import PDFDocument from 'pdfkit';

describe('MenuService', () => {
  let service: MenuService;
  let menuDao: jest.Mocked<MenuItemDao>;

  beforeEach(() => {
    menuDao = {
      findAll: jest.fn(),
    } as any;

    service = new MenuService(menuDao);
    jest.clearAllMocks();
  });

  it('should map raw → domain → response', async () => {
    const raw = [{ id: 1, type: 'Regular', size: 'Small', price: 2 }];
    const domain = [{}] as any;
    const response = { items: [] };

    menuDao.findAll.mockResolvedValue(raw as any);
    jest.spyOn(MenuMapper, 'toDomain').mockReturnValue(domain);
    jest.spyOn(MenuMapper, 'toResponse').mockReturnValue(response as any);

    const result = await service.getMenuItems();

    expect(MenuMapper.toDomain).toHaveBeenCalledWith(raw);
    expect(MenuMapper.toResponse).toHaveBeenCalledWith(domain);
    expect(result).toBe(response);
  });

  it('should throw if DAO throws', async () => {
    menuDao.findAll.mockRejectedValue(new Error('DAO error'));

    await expect(service.getMenuItems()).rejects.toThrow('DAO error');
  });

  describe('generateMenuPdf', () => {
    let mockDoc: { pipe: jest.Mock; fontSize: jest.Mock; text: jest.Mock; moveDown: jest.Mock; end: jest.Mock };
    let mockRes: { setHeader: jest.Mock };

    beforeEach(() => {
      mockDoc = {
        pipe: jest.fn(),
        fontSize: jest.fn().mockReturnThis(),
        text: jest.fn().mockReturnThis(),
        moveDown: jest.fn().mockReturnThis(),
        end: jest.fn(),
      };
      (PDFDocument as jest.MockedClass<typeof PDFDocument>).mockImplementation(() => mockDoc as any);

      mockRes = { setHeader: jest.fn() };
    });

    it('should set Content-Type and Content-Disposition headers', async () => {
      menuDao.findAll.mockResolvedValue([]);

      await service.generateMenuPdf(mockRes as any);

      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
      expect(mockRes.setHeader).toHaveBeenCalledWith(
        'Content-Disposition',
        'attachment; filename="Cafe-Menu.pdf"',
      );
    });

    it('should pipe the document to the response and call end', async () => {
      menuDao.findAll.mockResolvedValue([]);

      await service.generateMenuPdf(mockRes as any);

      expect(mockDoc.pipe).toHaveBeenCalledWith(mockRes);
      expect(mockDoc.end).toHaveBeenCalled();
    });

    it('should render each menu item using $ currency symbol', async () => {
      menuDao.findAll.mockResolvedValue([
        { type: 'Espresso', size: 'Small', price: 2.5 },
        { type: 'Latte', size: 'Large', price: 5 },
      ] as any);

      await service.generateMenuPdf(mockRes as any);

      expect(mockDoc.text).toHaveBeenCalledWith('Espresso (Small) - $2.50');
      expect(mockDoc.text).toHaveBeenCalledWith('Latte (Large) - $5.00');
      expect(mockDoc.text).not.toHaveBeenCalledWith(expect.stringContaining('€'));
    });
  });
});
