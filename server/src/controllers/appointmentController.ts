import { Request, Response, NextFunction } from 'express';
import * as appointmentService from '../services/appointmentService';
import { getIO } from '../socket';

export async function bookAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const appointment = await appointmentService.bookAppointment({
      patientId: req.user!.id,
      ...req.body,
    });

    getIO().emit('slot:booked', {
      doctorId: appointment.doctorId,
      appointmentDate: appointment.appointmentDate,
      startTime: appointment.startTime,
    });

    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
}

export async function getMyAppointments(req: Request, res: Response, next: NextFunction) {
  try {
    const list = await appointmentService.getPatientAppointments(req.user!.id);
    res.json(list);
  } catch (err) {
    next(err);
  }
}

export async function cancelAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const appointment = await appointmentService.cancelAppointment(
      req.params.id,
      req.user!.id,
    );

    getIO().emit('slot:cancelled', {
      doctorId: appointment.doctorId,
      appointmentDate: appointment.appointmentDate,
      startTime: appointment.startTime,
    });

    res.json(appointment);
  } catch (err) {
    next(err);
  }
}
