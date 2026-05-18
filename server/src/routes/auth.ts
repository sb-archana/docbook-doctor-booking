import { Router } from 'express';
import { z } from 'zod';
import * as authController from '../controllers/authController';
import { validate } from '../middleware/validate';
import { authenticate, authenticateDoctor } from '../middleware/auth';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.get('/me', authenticate, authController.me);

router.post('/doctor-login', validate(loginSchema), authController.doctorLogin);
router.get('/doctor-me', authenticateDoctor, authController.doctorMe);

export default router;
