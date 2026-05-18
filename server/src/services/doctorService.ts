import { eq, ilike, and, sql } from 'drizzle-orm';
import { db } from '../db';
import { doctors, doctorSchedules, appointments } from '../db/schema';
import { timeToMinutes, minutesToTime } from '../utils/time';
import { encryptPhone, decryptPhone } from '../utils/phoneEncryption';

export async function listDoctors(filters: {
  specialization?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const { specialization, search, page = 1, limit = 12 } = filters;
  const offset = (page - 1) * limit;

  const conditions = [eq(doctors.isActive, true)];
  if (specialization) conditions.push(eq(doctors.specialization, specialization));
  if (search) conditions.push(ilike(doctors.name, `%${search}%`));

  const rows = await db
    .select()
    .from(doctors)
    .where(and(...conditions))
    .orderBy(doctors.name)
    .limit(limit)
    .offset(offset);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(doctors)
    .where(and(...conditions));

  const decrypted = rows.map((d) => ({ ...d, phone: d.phone ? decryptPhone(d.phone) : d.phone }));
  return { doctors: decrypted, total: count, page, limit };
}

export async function getDoctorById(id: string) {
  const [doctor] = await db.select().from(doctors).where(eq(doctors.id, id)).limit(1);
  if (!doctor) throw Object.assign(new Error('Doctor not found'), { status: 404 });

  const schedules = await db
    .select()
    .from(doctorSchedules)
    .where(and(eq(doctorSchedules.doctorId, id), eq(doctorSchedules.isActive, true)));

  return { ...doctor, phone: doctor.phone ? decryptPhone(doctor.phone) : doctor.phone, schedules };
}

export async function getAvailableSlots(doctorId: string, dateStr: string) {
  const date = new Date(dateStr);
  const dayOfWeek = date.getDay();

  const schedules = await db
    .select()
    .from(doctorSchedules)
    .where(
      and(
        eq(doctorSchedules.doctorId, doctorId),
        eq(doctorSchedules.dayOfWeek, dayOfWeek),
        eq(doctorSchedules.isActive, true),
      ),
    );

  if (schedules.length === 0) return [];

  const bookedSlots = await db
    .select({ startTime: appointments.startTime })
    .from(appointments)
    .where(
      and(
        eq(appointments.doctorId, doctorId),
        eq(appointments.appointmentDate, dateStr),
        sql`${appointments.status} != 'cancelled'`,
      ),
    );

  const bookedSet = new Set(bookedSlots.map((s) => s.startTime));

  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const nowMins = dateStr === today ? now.getHours() * 60 + now.getMinutes() : -1;

  const allSlots: Array<{ startTime: string; endTime: string; isAvailable: boolean }> = [];

  for (const schedule of schedules) {
    let current = timeToMinutes(schedule.startTime);
    const end = timeToMinutes(schedule.endTime);

    while (current + schedule.slotDuration <= end) {
      if (current > nowMins) {
        const slotStart = minutesToTime(current);
        const slotEnd = minutesToTime(current + schedule.slotDuration);
        allSlots.push({
          startTime: slotStart,
          endTime: slotEnd,
          isAvailable: !bookedSet.has(slotStart),
        });
      }
      current += schedule.slotDuration;
    }
  }

  allSlots.sort((a, b) => a.startTime.localeCompare(b.startTime));
  return allSlots;
}

export async function updateMyProfile(
  doctorId: string,
  data: {
    name?: string;
    phone?: string | null;
    bio?: string | null;
    experienceYears?: number;
    consultationFee?: number;
  },
) {
  const { phone, ...rest } = data;
  const updateData: Record<string, unknown> = { ...rest, updatedAt: new Date() };
  if (phone !== undefined) {
    updateData.phone = phone ? encryptPhone(phone) : null;
  }

  const [updated] = await db
    .update(doctors)
    .set(updateData)
    .where(eq(doctors.id, doctorId))
    .returning({
      id: doctors.id,
      name: doctors.name,
      email: doctors.email,
      phone: doctors.phone,
      specialization: doctors.specialization,
      bio: doctors.bio,
      experienceYears: doctors.experienceYears,
      imageUrl: doctors.imageUrl,
      consultationFee: doctors.consultationFee,
      isActive: doctors.isActive,
      createdAt: doctors.createdAt,
      updatedAt: doctors.updatedAt,
    });

  if (!updated) throw Object.assign(new Error('Doctor not found'), { status: 404 });
  return { ...updated, phone: updated.phone ? decryptPhone(updated.phone) : updated.phone };
}

export async function getSpecializations(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ specialization: doctors.specialization })
    .from(doctors)
    .where(eq(doctors.isActive, true))
    .orderBy(doctors.specialization);
  return rows.map((r) => r.specialization);
}
