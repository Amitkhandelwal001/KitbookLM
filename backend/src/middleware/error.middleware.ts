import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { ZodError } from 'zod';
import { MulterError } from 'multer';
import { MAX_FILE_SIZE_MB } from '../constants/uploads';

export const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (err instanceof ZodError) {
    return res.status(400).json({
      status: 'fail',
      message: err.issues.map((e: any) => e.message).join(', '),
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'fail',
      message: err.message,
    });
  }

  if (err instanceof MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ status: 'fail', message: `File is too big. The limit is ${MAX_FILE_SIZE_MB} MB.` });
  }

  // Thrown by express.json()
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ status: 'fail', message: 'This is too big to save.' });
  }

  console.error('ERROR 💥', err);
  res.status(500).json({
    status: 'error',
    message: 'Something went very wrong!',
  });
};
