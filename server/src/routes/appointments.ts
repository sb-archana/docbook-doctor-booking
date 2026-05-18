import { Router } from 'express';
import { z } from 'zod';
import * as appointmentController from '../controllers/appointmentController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

const bookSchema = z.object({
  doctorId: z.string().uuid(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  notes: z.string().max(500).optional(),
});

router.use(authenticate);
router.post('/', validate(bookSchema), appointmentController.bookAppointment);
router.get('/', appointmentController.getMyAppointments);
router.patch('/:id/cancel', appointmentController.cancelAppointment);

export default router;
