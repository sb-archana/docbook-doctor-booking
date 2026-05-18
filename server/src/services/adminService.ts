import { eq, and, desc, sql, count } from 'drizzle-orm';
import { db } from '../db';
import { doctors, doctorSchedules, appointments, users } from '../db/schema';
import { encryptPhone, decryptPhone } from '../utils/phoneEncryption';

export async function getStats() {
  const [[{ totalDoctors }], [{ totalPatients }], [{ totalAppointments }], [{ todayCount }]] =
    await Promise.all([
      db.select({ totalDoctors: count() }).from(doctors).where(eq(doctors.isActive, true)),
      db
        .select({ totalPatients: count() })
        .from(users)
        .where(eq(users.role, 'patient')),
      db.select({ totalAppointments: count() }).from(appointments),
      db
        .select({ todayCount: count() })
        .from(appointments)
        .where(
          and(
            eq(appointments.appointmentDate, new Date().toISOString().split('T')[0]),
            sql`${appointments.status} != 'cancelled'`,
          ),
        ),
    ]);

  const revenueRows = await db
    .select({ fee: doctors.consultationFee })
    .from(appointments)
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(eq(appointments.status, 'completed'));

  const totalRevenue = revenueRows.reduce((sum, r) => sum + (r.fee ?? 0), 0);

  return { totalDoctors, totalPatients, totalAppointments, todayCount, totalRevenue };
}

export async function getAllDoctors() {
  const rows = await db.select().from(doctors).orderBy(doctors.name);
  return rows.map((d) => ({ ...d, phone: d.phone ? decryptPhone(d.phone) : d.phone }));
}

export async function createDoctor(data: {
  name: string;
  email: string;
  phone?: string;
  specialization: string;
  bio?: string;
  experienceYears: number;
  imageUrl?: string;
  photoFileId?: number;
  consultationFee: number;
}) {
  const payload = { ...data, phone: data.phone ? encryptPhone(data.phone) : undefined };
  const [doctor] = await db.insert(doctors).values(payload).returning();
  return { ...doctor, phone: doctor.phone ? decryptPhone(doctor.phone) : doctor.phone };
}

export async function updateDoctor(
  id: string,
  data: Partial<{
    name: string;
    email: string;
    phone: string;
    specialization: string;
    bio: string;
    experienceYears: number;
    imageUrl: string;
    photoFileId: number;
    consultationFee: number;
    isActive: boolean;
  }>,
) {
  const payload = data.phone !== undefined
    ? { ...data, phone: data.phone ? encryptPhone(data.phone) : data.phone }
    : data;
  const [doctor] = await db
    .update(doctors)
    .set({ ...payload, updatedAt: new Date() })
    .where(eq(doctors.id, id))
    .returning();

  if (!doctor) throw Object.assign(new Error('Doctor not found'), { status: 404 });
  return { ...doctor, phone: doctor.phone ? decryptPhone(doctor.phone) : doctor.phone };
}

export async function deleteDoctor(id: string) {
  const [deleted] = await db.delete(doctors).where(eq(doctors.id, id)).returning({ id: doctors.id });
  if (!deleted) throw Object.assign(new Error('Doctor not found'), { status: 404 });
}

export async function getAllPatients(opts: { page: number; limit: number }) {
  const offset = (opts.page - 1) * opts.limit;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(users)
      .where(eq(users.role, 'patient'))
      .orderBy(desc(users.createdAt))
      .limit(opts.limit)
      .offset(offset),
    db.select({ total: count() }).from(users).where(eq(users.role, 'patient')),
  ]);
  const data = rows.map((u) => ({ ...u, phone: u.phone ? decryptPhone(u.phone) : u.phone }));
  return { data, total: Number(total), page: opts.page, limit: opts.limit };
}

export async function getPatientById(id: string) {
  const [patient] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), eq(users.role, 'patient')));
  if (!patient) throw Object.assign(new Error('Patient not found'), { status: 404 });

  const appts = await db
    .select({
      id: appointments.id,
      appointmentDate: appointments.appointmentDate,
      startTime: appointments.startTime,
      endTime: appointments.endTime,
      status: appointments.status,
      notes: appointments.notes,
      createdAt: appointments.createdAt,
      doctor: { id: doctors.id, name: doctors.name, specialization: doctors.specialization },
    })
    .from(appointments)
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(eq(appointments.patientId, id))
    .orderBy(desc(appointments.appointmentDate), desc(appointments.startTime));

  return {
    ...patient,
    phone: patient.phone ? decryptPhone(patient.phone) : patient.phone,
    appointments: appts,
  };
}

export async function getDoctorSchedules(doctorId: string) {
  return db
    .select()
    .from(doctorSchedules)
    .where(eq(doctorSchedules.doctorId, doctorId))
    .orderBy(doctorSchedules.dayOfWeek);
}

export async function createSchedule(data: {
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
}) {
  const [schedule] = await db.insert(doctorSchedules).values(data).returning();
  return schedule;
}

export async function updateSchedule(
  id: string,
  data: Partial<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotDuration: number;
    isActive: boolean;
  }>,
) {
  const [schedule] = await db
    .update(doctorSchedules)
    .set(data)
    .where(eq(doctorSchedules.id, id))
    .returning();
  if (!schedule) throw Object.assign(new Error('Schedule not found'), { status: 404 });
  return schedule;
}

export async function deleteSchedule(id: string) {
  await db.delete(doctorSchedules).where(eq(doctorSchedules.id, id));
}

export async function getAllAppointments(filters: {
  status?: string;
  doctorId?: string;
  page?: number;
  limit?: number;
}) {
  const { status, doctorId, page = 1, limit = 20 } = filters;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (status) conditions.push(eq(appointments.status, status as 'pending' | 'confirmed' | 'cancelled' | 'completed'));
  if (doctorId) conditions.push(eq(appointments.doctorId, doctorId));

  const rows = await db
    .select({
      id: appointments.id,
      appointmentDate: appointments.appointmentDate,
      startTime: appointments.startTime,
      endTime: appointments.endTime,
      status: appointments.status,
      notes: appointments.notes,
      createdAt: appointments.createdAt,
      patient: { id: users.id, name: users.name, email: users.email, phone: users.phone },
      doctor: { id: doctors.id, name: doctors.name, specialization: doctors.specialization },
    })
    .from(appointments)
    .innerJoin(users, eq(appointments.patientId, users.id))
    .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(appointments.appointmentDate), desc(appointments.startTime))
    .limit(limit)
    .offset(offset);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(appointments)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  const decrypted = rows.map((r) => ({
    ...r,
    patient: r.patient
      ? { ...r.patient, phone: r.patient.phone ? decryptPhone(r.patient.phone) : r.patient.phone }
      : r.patient,
  }));
  return { appointments: decrypted, total, page, limit };
}

export async function updateAppointmentStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed',
) {
  const [appt] = await db
    .update(appointments)
    .set({ status, updatedAt: new Date() })
    .where(eq(appointments.id, id))
    .returning();
  if (!appt) throw Object.assign(new Error('Appointment not found'), { status: 404 });
  return appt;
}
