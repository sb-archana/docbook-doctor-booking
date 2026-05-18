import { Router } from 'express';
import { z } from 'zod';
import * as adminController from '../controllers/adminController';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
router.use(authenticate, requireAdmin);

const doctorSchema = z.object({
  name: z.string().min(2).max(255),
  email: z.string().email(),
  phone: z.string().optional(),
  specialization: z.string().min(2).max(255),
  bio: z.string().optional(),
  experienceYears: z.number().int().min(0),
  imageUrl: z.string().url().optional().or(z.literal('')),
  photoFileId: z.number().int().positive().optional(),
  consultationFee: z.number().int().min(0),
});

const scheduleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  slotDuration: z.number().int().min(10).max(120),
});

const statusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
});

router.get('/stats', adminController.getStats);
router.get('/doctors', adminController.listDoctors);
router.post('/doctors', validate(doctorSchema), adminController.createDoctor);
router.put('/doctors/:id', validate(doctorSchema.partial()), adminController.updateDoctor);
router.delete('/doctors/:id', adminController.deleteDoctor);
router.get('/doctors/:doctorId/schedules', adminController.getDoctorSchedules);
router.post('/doctors/:doctorId/schedules', validate(scheduleSchema), adminController.createSchedule);
router.put('/schedules/:id', validate(scheduleSchema.partial()), adminController.updateSchedule);
router.delete('/schedules/:id', adminController.deleteSchedule);
router.get('/patients', adminController.listPatients);
router.get('/patients/:id', adminController.getPatient);
router.get('/appointments', adminController.listAppointments);
router.patch('/appointments/:id/status', validate(statusSchema), adminController.updateAppointmentStatus);

export default router;
