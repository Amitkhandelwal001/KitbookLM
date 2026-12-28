import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB } from '../constants/uploads';
import { AppError } from '../utils/AppError';

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

export const uploadMiddleware = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_EXTENSIONS.includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
    cb(new AppError('This file type is not supported. Use PDF, DOCX, TXT, Markdown, CSV or an image.', 400));
  },
  limits: {
    fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, // single file limit (we validate overall limit later)
  },
});
