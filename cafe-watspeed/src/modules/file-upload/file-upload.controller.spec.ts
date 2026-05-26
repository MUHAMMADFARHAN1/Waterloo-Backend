import { FileController, generateFilename, uploadFileFilter } from './file-upload.controller';
import { FileService } from '../../services/file-upload.service';
import { BadRequestException } from '@nestjs/common';

describe('FileController', () => {
  let controller: FileController;
  let service: jest.Mocked<FileService>;

  beforeEach(() => {
    service = {
      handleUpload: jest.fn(),
    } as any;

    controller = new FileController(service);
  });

  it('should upload file and return response', () => {
    const file = { filename: 'test.png' } as Express.Multer.File;

    const mockResponse = {
      message: 'File uploaded successfully',
      filename: 'test.png',
    };

    service.handleUpload.mockReturnValue(mockResponse);

    const result = controller.uploadFile(file);

    expect(service.handleUpload).toHaveBeenCalledWith(file);
    expect(result).toEqual(mockResponse);
  });

  it('should throw BadRequestException if file is missing', () => {
    expect(() => controller.uploadFile(undefined as any)).toThrow(BadRequestException);
    expect(() => controller.uploadFile(undefined as any)).toThrow(
      'Only image files are allowed (jpg, jpeg, png, gif)',
    );
  });
});

describe('uploadFileFilter', () => {
  it('should accept file with allowed extension', () => {
    const cb = jest.fn();
    const file = { originalname: 'photo.png' } as Express.Multer.File;

    uploadFileFilter({}, file, cb);

    expect(cb).toHaveBeenCalledWith(null, true);
  });

  it.each(['photo.jpg', 'photo.jpeg', 'photo.gif', 'PHOTO.PNG', 'photo.JPG'])(
    'should accept %s',
    (name) => {
      const cb = jest.fn();
      uploadFileFilter({}, { originalname: name } as Express.Multer.File, cb);
      expect(cb).toHaveBeenCalledWith(null, true);
    },
  );

  it('should reject file with disallowed extension', () => {
    const cb = jest.fn();
    const file = { originalname: 'document.txt' } as Express.Multer.File;

    uploadFileFilter({}, file, cb);

    expect(cb).toHaveBeenCalledWith(null, false);
  });

  it('should reject file with empty originalname', () => {
    const cb = jest.fn();
    const file = { originalname: '' } as Express.Multer.File;

    uploadFileFilter({}, file, cb);

    expect(cb).toHaveBeenCalledWith(null, false);
  });

  it('should reject file with no originalname', () => {
    const cb = jest.fn();
    const file = {} as Express.Multer.File;

    uploadFileFilter({}, file, cb);

    expect(cb).toHaveBeenCalledWith(null, false);
  });
});

describe('generateFilename', () => {
  it('should call cb with null error and a unique filename preserving extension', () => {
    const cb = jest.fn();
    const file = { originalname: 'photo.jpg' } as Express.Multer.File;

    generateFilename({}, file, cb);

    expect(cb).toHaveBeenCalledWith(null, expect.stringMatching(/^\d+-\d+\.jpg$/));
  });

  it('should generate different filenames on successive calls', () => {
    const cb1 = jest.fn();
    const cb2 = jest.fn();
    const file = { originalname: 'image.png' } as Express.Multer.File;

    generateFilename({}, file, cb1);
    generateFilename({}, file, cb2);

    const name1 = (cb1.mock.calls[0] as [null, string])[1];
    const name2 = (cb2.mock.calls[0] as [null, string])[1];
    expect(name1).not.toBe(name2);
  });
});
