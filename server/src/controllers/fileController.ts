import { Request, Response, NextFunction } from 'express';
import * as fileService from '../services/fileService';

export async function uploadFile(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file provided' });
      return;
    }
    const id = await fileService.saveFile(req.file.buffer, {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
    res.status(201).json({ id });
  } catch (err) {
    next(err);
  }
}

export async function serveFile(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      res.status(400).json({ message: 'Invalid file id' });
      return;
    }
    const file = await fileService.getFile(id);
    if (!file) {
      res.status(404).json({ message: 'File not found' });
      return;
    }
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Length', file.buffer.length);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(file.buffer);
  } catch (err) {
    next(err);
  }
}
