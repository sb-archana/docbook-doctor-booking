import { Router } from 'express';
import { z } from 'zod';
import * as doctorController from '../controllers/doctorController';
import { authenticateDoctor } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.get('/', doctorController.listDoctors);
router.get('/specializations', doctorController.getSpecializations);

// Doctor-only routes (must come before /:id to avoid conflicts)
router.put(
  '/my/profile',
  authenticateDoctor,
  validate(
    z.object({
      name: z.string().min(1).max(255).optional(),
      phone: z.string().max(20).nullable().optional(),
      bio: z.string().max(1000).nullable().optional(),
      experienceYears: z.number().int().min(0).optional(),
      consultationFee: z.number().int().min(0).optional(),
    }),
  ),
  doctorController.updateMyProfile,
);
router.get('/my/appointments', authenticateDoctor, doctorController.getMyAppointments);
router.patch(
  '/my/appointments/:id/status',
  authenticateDoctor,
  validate(z.object({ status: z.enum(['confirmed', 'completed']) })),
  doctorController.updateAppointmentStatus,
);

router.get('/:id', doctorController.getDoctorById);
router.get('/:id/slots', doctorController.getAvailableSlots);

export default router;
