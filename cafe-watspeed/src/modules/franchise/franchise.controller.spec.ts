import { FranchiseController } from './franchise.controller';

describe('FranchiseController', () => {
  let controller: FranchiseController;

  beforeEach(() => {
    controller = new FranchiseController();
  });

  describe('calculator', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should return undefined (renders template)', () => {
      expect(controller.calculator()).toBe(undefined);
    });
  });
});
