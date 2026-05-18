import { eq, and, desc, sql } from 'drizzle-orm';
import { db } from '../db';
import { appointments, doctors, users, doctorSchedules } from '../db/schema';
import { timeToMinutes, minutesToTime } from '../utils/time';
import { decryptPhone } from '../utils/phoneEncryption';

export async function bookAppointment(data: {
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  startTime: string;
  notes?: string;
}) {
  const { patientId, doctorId, appointmentDate, startTime, notes } = data;

  const today = new Date().toISOString().split('T')[0];
  if (appointmentDate < today) {
    throw Object.assign(new Error('Cannot book appointments in the past'), { status: 400 });
  }

  const apptDate = new Date(appointmentDate);
  if (isNaN(apptDate.getTime())) {
    throw Object.assign(new Error('Invalid appointment date'), { status: 400 });
  }
  const dayOfWeek = apptDate.getDay();

  const [schedule] = await db
    .select()
    .from(doctorSchedules)
    .where(
      and(
        eq(doctorSchedules.doctorId, doctorId),
        eq(doctorSchedules.dayOfWeek, dayOfWeek),
        eq(doctorSchedules.isActive, true),
      ),
    )
    .limit(1);

  if (!schedule) {
    throw Object.assign(new Error('Doctor is not available on this day'), { status: 400 });
  }

  const startMins = timeToMinutes(startTime);
  const schedStart = timeToMinutes(schedule.startTime);
  const schedEnd = timeToMinutes(schedule.endTime);

  if (startMins < schedStart || startMins + schedule.slotDuration > schedEnd) {
    throw Object.assign(new Error('Invalid slot time'), { status: 400 });
  }

  // Ensure the requested startTime aligns to the slot grid
  if ((startMins - schedStart) % schedule.slotDuration !== 0) {
    throw Object.assign(new Error('Invalid slot time'), { status: 400 });
  }

  // Reject if the slot has already passed today
  if (appointmentDate === today) {
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    if (startMins <= nowMins) {
      throw Object.assign(new Error('This slot has already passed'), { status: 400 });
    }
  }

  const endTime = minutesToTime(startMins + schedule.slotDuration);

  return await db.transaction(async (tx) => {
    const lockKey = `${doctorId}-${appointmentDate}-${startTime}`;
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtext(${lockKey})::bigint)`,
    );

    const existing = await tx
      .select({ id: appointments.id })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, doctorId),
          eq(appointments.appointmentDate, appointmentDate),
          eq(appointments.startTime, startTime),
          sql`${appointments.status} != 'cancelled'`,
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      throw Object.assign(new Error('This slot is already booked'), { status: 409 });
    }

    const [appointment] = await tx
      .insert(appointments)
      .values({ patientId, doctorId, appointmentDate, startTime, endTime, notes })
      .returning();

    return appointment;
  });
}

export async function getPatientAppointments(patientId: string) {
  const rows = await db
    .select({
      id: appointments.id,
      appointmentDate: appointments.appointmentDate,
      startTime: appointments.startTime,
      endTime: appointments.endTime,
      status: appointments.status,
      notes: appointments.notes,
      createdAt: appointments.createdAt,
      doctor: {
        id: doctors.id,
        name: doctors.name,
        specialization: doctors.specialization,
        imageUrl: doctors.imageUrl,
        consultationFee: doctors.consultationFee,
      },
    })
    .from(appointments)
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(eq(appointments.patientId, patientId))
    .orderBy(desc(appointments.appointmentDate), desc(appointments.startTime));

  return rows;
}

export async function getDoctorAppointments(doctorId: string) {
  const rows = await db
    .select({
      id: appointments.id,
      appointmentDate: appointments.appointmentDate,
      startTime: appointments.startTime,
      endTime: appointments.endTime,
      status: appointments.status,
      notes: appointments.notes,
      createdAt: appointments.createdAt,
      patient: {
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
      },
    })
    .from(appointments)
    .innerJoin(users, eq(appointments.patientId, users.id))
    .where(eq(appointments.doctorId, doctorId))
    .orderBy(desc(appointments.appointmentDate), desc(appointments.startTime));

  return rows.map((r) => ({
    ...r,
    patient: r.patient
      ? { ...r.patient, phone: r.patient.phone ? decryptPhone(r.patient.phone) : r.patient.phone }
      : r.patient,
  }));
}

export async function updateAppointmentStatusByDoctor(
  appointmentId: string,
  doctorId: string,
  status: 'confirmed' | 'completed',
) {
  const [appt] = await db.select().from(appointments).where(eq(appointments.id, appointmentId)).limit(1);
  if (!appt) throw Object.assign(new Error('Appointment not found'), { status: 404 });
  if (appt.doctorId !== doctorId) throw Object.assign(new Error('Not authorized'), { status: 403 });
  if (appt.status === 'cancelled')
    throw Object.assign(new Error('Cannot update a cancelled appointment'), { status: 400 });

  const [updated] = await db
    .update(appointments)
    .set({ status, updatedAt: new Date() })
    .where(eq(appointments.id, appointmentId))
    .returning();

  return updated;
}

export async function cancelAppointment(appointmentId: string, patientId: string) {
  const [appt] = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, appointmentId))
    .limit(1);

  if (!appt) throw Object.assign(new Error('Appointment not found'), { status: 404 });
  if (appt.patientId !== patientId)
    throw Object.assign(new Error('Not authorized'), { status: 403 });
  if (appt.status === 'cancelled')
    throw Object.assign(new Error('Already cancelled'), { status: 400 });

  const now = new Date();
  const apptDateTime = new Date(`${appt.appointmentDate}T${appt.startTime}`);
  if (apptDateTime <= now) {
    throw Object.assign(new Error('Cannot cancel past appointments'), { status: 400 });
  }

  const [updated] = await db
    .update(appointments)
    .set({ status: 'cancelled', updatedAt: new Date() })
    .where(eq(appointments.id, appointmentId))
    .returning();

  return updated;
}
