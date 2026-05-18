import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth';
import * as fileController from '../controllers/fileController';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

router.post('/', authenticate, upload.single('file'), fileController.uploadFile);
router.get('/:id', fileController.serveFile);

export default router;
