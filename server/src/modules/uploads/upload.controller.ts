import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/errors/AppError';
import {
  ensureDirectoryExists,
  resolvePublicOrigin,
} from '../../utils/fileUtils';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';

const uploadsDirectory = path.resolve(__dirname, '../../../public/uploads');

// Multer Storage Configuration
// On Vercel serverless, the filesystem is read-only outside /tmp and ephemeral across invocations,
// so use memoryStorage and encode small images as portable data URIs unless an external bucket is configured.
const storage = process.env.VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => {
        ensureDirectoryExists(uploadsDirectory);
        cb(null, uploadsDirectory);
      },
      filename: (_req, file, cb) => {
        const uniqueSuffix = crypto.randomBytes(16).toString('hex');
        const ext = path.extname(file.originalname);
        cb(null, `${uniqueSuffix}${ext}`);
      },
    });

// File filter for security
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/webp', // Thumbnails
    'application/pdf', // PDF Lessons
    'video/mp4',
    'video/webm', // Video Lessons
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        'Invalid file type. Only JPG, PNG, WEBP, PDF, MP4, and WEBM are allowed.',
        400
      )
    );
  }
};

export const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max
  fileFilter,
});

export const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.file) {
      throw AppError.badRequest('No file uploaded');
    }

    if (process.env.VERCEL && req.file.buffer) {
      const filename = `${crypto.randomBytes(16).toString('hex')}${path.extname(req.file.originalname)}`;
      const fileUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

      res.status(201).json({
        status: 'success',
        data: {
          url: fileUrl,
          filename,
          mimetype: req.file.mimetype,
          size: req.file.size,
        },
      });
      return;
    }

    const publicOrigin = resolvePublicOrigin(req);
    const baseUrl = publicOrigin || `${req.protocol}://${req.get('host')}`;
    const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

    res.status(201).json({
      status: 'success',
      data: {
        url: fileUrl,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
    });
  } catch (error) {
    next(error);
  }
};
