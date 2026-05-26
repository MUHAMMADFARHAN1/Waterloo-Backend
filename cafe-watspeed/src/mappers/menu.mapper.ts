import { MenuItem } from '../domain/menu-item';
import { Coffee } from '../domain/coffee';
import { CoffeeType } from '../domain/enum/coffee-type.enum';
import { CoffeeSize } from '../domain/enum/coffee-size.enum';
import { MenuResponseDto } from '../messages/responses/menu.response';
import { MenuItemEntity } from '../entities/menu-item.entity';

/**
 * Mapper for converting between menu entity, domain, and response representations.
 */
export class MenuMapper {
  /**
   * Converts an array of menu item entities into domain objects.
   * @param raw - The raw menu item entities from the DAO.
   * @returns An array of {@link MenuItem} domain objects.
   */
  static toDomain(raw: MenuItemEntity[]): MenuItem[] {
    return raw.map((item) => {
      return new MenuItem(
        item.id,
        new Coffee(item.type as CoffeeType, item.size as CoffeeSize, item.price),
        item.price,
      );
    });
  }

  /**
   * Converts an array of menu domain objects into a response DTO.
   * @param items - The menu domain objects.
   * @returns A {@link MenuResponseDto} containing the menu items.
   */
  static toResponse(items: MenuItem[]): MenuResponseDto {
    return {
      items: items.map((item) => ({
        type: item.coffee.type,
        size: item.coffee.size,
        price: item.price,
      })),
    };
  }
}
