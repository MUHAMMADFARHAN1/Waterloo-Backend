import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { FileService } from '../../services/file-upload.service';
import { ApiTags, ApiConsumes, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MAX_FILE_SIZE } from '../../common/constants';

/**
 * Generates a unique timestamped filename preserving the original file extension.
 * Exported for unit testing.
 */
export function generateFilename(
  _req: unknown,
  file: Express.Multer.File,
  cb: (error: Error | null, filename: string) => void,
): void {
  const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
  cb(null, `${uniqueName}${extname(file.originalname)}`);
}

/**
 * Validates that the uploaded file has a non-empty name and an allowed image extension.
 * Silently rejects the file (cb(null, false)) on failure so NestJS handles the 400 response
 * via the controller guard rather than through multer's error propagation chain.
 * Exported for unit testing.
 */
export function uploadFileFilter(
  _req: unknown,
  file: Express.Multer.File,
  cb: (error: null, acceptFile: boolean) => void,
): void {
  if (!file.originalname || !file.originalname.match(/\.(jpg|jpeg|png|gif)$/i)) {
    cb(null, false);
    return;
  }
  cb(null, true);
}

/**
 * Controller for handling file upload operations.
 * Accepts image files (jpg, jpeg, png, gif) via multipart/form-data.
 */
@ApiTags('Files')
@Controller('files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  /**
   * Uploads an image file to the server.
   * Accepts jpg, jpeg, png, gif (case-insensitive). Rejects all other extensions with 400.
   * Saves the file to ./uploads with a unique name in the format `{timestamp}-{random}.{ext}`.
   * @param file - The uploaded file processed by Multer.
   * @returns `{ message: 'File uploaded successfully', filename: '<saved filename>' }`
   */
  @Post('upload')
  @ApiOperation({
    summary: 'Upload an image file',
    description:
      'Accepts a multipart/form-data POST with an image file (jpg, jpeg, png, or gif — case-insensitive). ' +
      'The file must be sent in a field named "file". ' +
      'Saves to the ./uploads directory with a unique name ({timestamp}-{random}.{ext}). ' +
      `Maximum file size is ${MAX_FILE_SIZE / 1024 / 1024} MB.`,
  })
  @ApiResponse({
    status: 201,
    description: 'File uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'File uploaded successfully' },
        filename: { type: 'string', example: '1714123456789-987654321.png' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'No file provided, wrong field name, or unsupported file extension',
  })
  @ApiResponse({ status: 413, description: 'File exceeds the 2 MB size limit' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: generateFilename,
      }),
      fileFilter: uploadFileFilter,
      limits: {
        fileSize: MAX_FILE_SIZE,
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Only image files are allowed (jpg, jpeg, png, gif)');
    }

    return this.fileService.handleUpload(file);
  }
}
