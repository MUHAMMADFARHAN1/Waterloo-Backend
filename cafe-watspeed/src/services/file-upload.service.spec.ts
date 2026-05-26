import { FileService } from './file-upload.service';

describe('FileService', () => {
  let service: FileService;

  beforeEach(() => {
    service = new FileService();
  });

  it('should return upload response', () => {
    const file = {
      filename: 'test.png',
    } as Express.Multer.File;

    const result = service.handleUpload(file);

    expect(result).toEqual({
      message: 'File uploaded successfully',
      filename: 'test.png',
    });
  });
});