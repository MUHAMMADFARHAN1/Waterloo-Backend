import { Injectable } from '@nestjs/common';

/**
 * Service for handling file upload operations.
 */
@Injectable()
export class FileService {
  /**
   * Processes a successfully uploaded file and returns a response payload.
   * @param file - The uploaded file object from Multer.
   * @returns An object with a success message and the saved filename.
   */
  handleUpload(file: Express.Multer.File) {
    return {
      message: 'File uploaded successfully',
      filename: file.filename,
    };
  }
}
