import { Test, TestingModule } from '@nestjs/testing';
import { FranchiseModule } from './franchise.module';
import { FranchiseController } from './franchise.controller';

describe('FranchiseModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [FranchiseModule],
    }).compile();
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide FranchiseController', () => {
    const controller = module.get<FranchiseController>(FranchiseController);
    expect(controller).toBeDefined();
  });
});
