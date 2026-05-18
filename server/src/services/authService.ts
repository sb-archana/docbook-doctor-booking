import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { users, doctors } from '../db/schema';
import { encryptPhone, decryptPhone } from '../utils/phoneEncryption';

export async function register(data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const existing = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
  if (existing.length > 0) {
    throw Object.assign(new Error('Email already registered'), { status: 409 });
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const encryptedPhone = data.phone ? encryptPhone(data.phone) : undefined;
  const [user] = await db
    .insert(users)
    .values({ name: data.name, email: data.email, passwordHash, phone: encryptedPhone })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
    });

  const token = signToken(user.id, user.role);
  return { user: { ...user, phone: user.phone ? decryptPhone(user.phone) : user.phone }, token };
}

export async function login(email: string, password: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  const token = signToken(user.id, user.role);
  const { passwordHash: _, ...safeUser } = user;
  return { user: { ...safeUser, phone: safeUser.phone ? decryptPhone(safeUser.phone) : safeUser.phone }, token };
}

export async function getMe(userId: string) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  return { ...user, phone: user.phone ? decryptPhone(user.phone) : user.phone };
}

export async function loginDoctor(email: string, password: string) {
  const [doctor] = await db.select().from(doctors).where(eq(doctors.email, email)).limit(1);
  if (!doctor || !doctor.passwordHash) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  const valid = await bcrypt.compare(password, doctor.passwordHash);
  if (!valid) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  const token = signToken(doctor.id, 'doctor');
  const { passwordHash: _, ...safeDoctor } = doctor;
  return { doctor: { ...safeDoctor, phone: safeDoctor.phone ? decryptPhone(safeDoctor.phone) : safeDoctor.phone }, token };
}

export async function getDoctorMe(doctorId: string) {
  const [doctor] = await db
    .select({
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
    })
    .from(doctors)
    .where(eq(doctors.id, doctorId))
    .limit(1);

  if (!doctor) throw Object.assign(new Error('Doctor not found'), { status: 404 });
  return { ...doctor, phone: doctor.phone ? decryptPhone(doctor.phone) : doctor.phone };
}

function signToken(id: string, role: string): string {
  return jwt.sign({ id, role }, process.env.JWT_SECRET!, { expiresIn: '7d' });
}
