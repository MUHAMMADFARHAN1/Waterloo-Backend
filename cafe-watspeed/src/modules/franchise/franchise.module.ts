import { Module } from '@nestjs/common';
import { FranchiseController } from './franchise.controller';

/**
 * Module for franchise-related features, including the franchise profit calculator page.
 */
@Module({
  controllers: [FranchiseController],
})
export class FranchiseModule {}
