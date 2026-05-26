import { AppService } from './app.service';

describe('AppService', () => {
  let service: AppService;

  beforeEach(() => {
    service = new AppService();
  });

  describe('getHealth', () => {
    it('should return API status message', () => {
      const result = service.getHealth();
      expect(result).toBe('Cafe Watspeed API is running');
    });
  });
});
