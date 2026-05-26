import { MenuController } from './menu.controller';
import { MenuService } from '../../services/menu.service';

describe('MenuController', () => {
  let controller: MenuController;
  let service: jest.Mocked<MenuService>;

  beforeEach(() => {
    service = {
      getMenuItems: jest.fn(),
      generateMenuPdf: jest.fn(),
    } as any;

    controller = new MenuController(service);
  });

  it('should return menu items', () => {
    const mockResponse = { items: [] };

    service.getMenuItems.mockReturnValue(mockResponse as any);

    const result = controller.getMenu();

    expect(service.getMenuItems).toHaveBeenCalled();
    expect(result).toBe(mockResponse);
  });

  it('should throw if service throws', () => {
    service.getMenuItems.mockImplementation(() => {
      throw new Error('Service error');
    });

    expect(() => controller.getMenu()).toThrow('Service error');
  });

  it('should call service to generate PDF', async () => {
    const res = {} as any;

    service.generateMenuPdf.mockResolvedValue(undefined);

    await controller.getMenuPdf(res);

    expect(service.generateMenuPdf).toHaveBeenCalledWith(res);
  });
});
