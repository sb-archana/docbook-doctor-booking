import { Request, Response, NextFunction } from 'express';
import * as adminService from '../services/adminService';
import { getIO } from '../socket';

function posInt(val: unknown, fallback: number): number {
  const n = parseInt(String(val), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await adminService.getStats());
  } catch (err) {
    next(err);
  }
}

export async function listDoctors(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await adminService.getAllDoctors());
  } catch (err) {
    next(err);
  }
}

export async function createDoctor(req: Request, res: Response, next: NextFunction) {
  try {
    const doctor = await adminService.createDoctor(req.body);
    res.status(201).json(doctor);
  } catch (err) {
    next(err);
  }
}

export async function updateDoctor(req: Request, res: Response, next: NextFunction) {
  try {
    const doctor = await adminService.updateDoctor(req.params.id, req.body);
    res.json(doctor);
  } catch (err) {
    next(err);
  }
}

export async function deleteDoctor(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.deleteDoctor(req.params.id);
    res.json({ message: 'Doctor deleted' });
  } catch (err) {
    next(err);
  }
}

export async function getDoctorSchedules(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await adminService.getDoctorSchedules(req.params.doctorId));
  } catch (err) {
    next(err);
  }
}

export async function createSchedule(req: Request, res: Response, next: NextFunction) {
  try {
    const schedule = await adminService.createSchedule({
      doctorId: req.params.doctorId,
      ...req.body,
    });
    res.status(201).json(schedule);
  } catch (err) {
    next(err);
  }
}

export async function updateSchedule(req: Request, res: Response, next: NextFunction) {
  try {
    const schedule = await adminService.updateSchedule(req.params.id, req.body);
    res.json(schedule);
  } catch (err) {
    next(err);
  }
}

export async function deleteSchedule(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.deleteSchedule(req.params.id);
    res.json({ message: 'Schedule deleted' });
  } catch (err) {
    next(err);
  }
}

export async function listAppointments(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, doctorId, page, limit } = req.query;
    res.json(
      await adminService.getAllAppointments({
        status: status as string,
        doctorId: doctorId as string,
        page: posInt(page, 1),
        limit: posInt(limit, 20),
      }),
    );
  } catch (err) {
    next(err);
  }
}

export async function listPatients(req: Request, res: Response, next: NextFunction) {
  try {
    const page = posInt(req.query.page, 1);
    const limit = posInt(req.query.limit, 20);
    res.json(await adminService.getAllPatients({ page, limit }));
  } catch (err) {
    next(err);
  }
}

export async function getPatient(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await adminService.getPatientById(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function updateAppointmentStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = req.body;
    const appt = await adminService.updateAppointmentStatus(req.params.id, status);

    getIO().emit('appointment:updated', { id: appt.id, status: appt.status });

    if (status === 'cancelled') {
      getIO().emit('slot:cancelled', {
        doctorId: appt.doctorId,
        appointmentDate: appt.appointmentDate,
        startTime: appt.startTime,
      });
    }

    res.json(appt);
  } catch (err) {
    next(err);
  }
}
