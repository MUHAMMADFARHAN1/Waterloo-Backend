import { MenuMapper } from './menu.mapper';
import { MenuItem } from '../domain/menu-item';
import { Coffee } from '../domain/coffee';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';

describe('MenuMapper', () => {
  it('should map Menu[] to MenuResponseDto', () => {
    const menus: MenuItem[] = [
      new MenuItem(1, new Coffee(CoffeeType.REGULAR, CoffeeSize.SMALL, 2), 2),
      new MenuItem(2, new Coffee(CoffeeType.ESPRESSO, CoffeeSize.MEDIUM, 4), 4),
    ];

    const result = MenuMapper.toResponse(menus);

    expect(result.items.length).toBe(2);
    expect(result.items[0]).toEqual({
      type: CoffeeType.REGULAR,
      size: CoffeeSize.SMALL,
      price: 2,
    });
    expect(result.items[1]).toEqual({
      type: CoffeeType.ESPRESSO,
      size: CoffeeSize.MEDIUM,
      price: 4,
    });
  });

  it('should return empty array when no items provided', () => {
    const result = MenuMapper.toResponse([]);
    expect(result.items).toEqual([]);
  });

  it('should map MenuItemEntity[] to Menu[] via toDomain', () => {
    const entities = [
      { id: 1, type: 'Regular', size: 'Small', price: 2 },
      { id: 4, type: 'Espresso', size: 'Large', price: 5 },
    ];

    const result = MenuMapper.toDomain(entities);

    expect(result.length).toBe(2);
    expect(result[0].id).toBe(1);
    expect(result[0].coffee.type).toBe(CoffeeType.REGULAR);
    expect(result[0].coffee.size).toBe(CoffeeSize.SMALL);
    expect(result[0].price).toBe(2);
    expect(result[1].id).toBe(4);
    expect(result[1].coffee.type).toBe(CoffeeType.ESPRESSO);
    expect(result[1].coffee.size).toBe(CoffeeSize.LARGE);
    expect(result[1].price).toBe(5);
  });
});
