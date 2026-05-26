import { Module } from '@nestjs/common';
import { FileController } from './file-upload.controller';
import { FileService } from '../../services/file-upload.service';

@Module({
  controllers: [FileController],
  providers: [FileService],
})
export class FileModule {}
