import { Request, Response, NextFunction } from 'express';
import * as doctorService from '../services/doctorService';
import * as appointmentService from '../services/appointmentService';

function posInt(val: unknown, fallback: number): number {
  const n = parseInt(String(val), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export async function listDoctors(req: Request, res: Response, next: NextFunction) {
  try {
    const { specialization, search, page, limit } = req.query;
    const result = await doctorService.listDoctors({
      specialization: specialization as string,
      search: search as string,
      page: posInt(page, 1),
      limit: posInt(limit, 12),
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getDoctorById(req: Request, res: Response, next: NextFunction) {
  try {
    const doctor = await doctorService.getDoctorById(req.params.id);
    res.json(doctor);
  } catch (err) {
    next(err);
  }
}

export async function getAvailableSlots(req: Request, res: Response, next: NextFunction) {
  try {
    const { date } = req.query;
    if (!date) {
      res.status(400).json({ message: 'date query param required' });
      return;
    }
    const slots = await doctorService.getAvailableSlots(req.params.id, date as string);
    res.json(slots);
  } catch (err) {
    next(err);
  }
}

export async function getSpecializations(req: Request, res: Response, next: NextFunction) {
  try {
    const list = await doctorService.getSpecializations();
    res.json(list);
  } catch (err) {
    next(err);
  }
}

export async function getMyAppointments(req: Request, res: Response, next: NextFunction) {
  try {
    const list = await appointmentService.getDoctorAppointments(req.doctor!.id);
    res.json(list);
  } catch (err) {
    next(err);
  }
}

export async function updateMyProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await doctorService.updateMyProfile(req.doctor!.id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function updateAppointmentStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await appointmentService.updateAppointmentStatusByDoctor(
      req.params.id,
      req.doctor!.id,
      req.body.status,
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
}
