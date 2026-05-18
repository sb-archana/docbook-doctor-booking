import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from './db';
import { users, doctors, doctorSchedules } from './db/schema';

const SPECIALIZATIONS = [
  'Cardiologist',
  'Dermatologist',
  'Neurologist',
  'Orthopedic',
  'Pediatrician',
  'Psychiatrist',
  'General Physician',
  'Gynecologist',
];

const DOCTOR_SEEDS = [
  {
    name: 'Dr. Sarah Mitchell',
    email: 'sarah.mitchell@docbook.com',
    specialization: 'Cardiologist',
    experienceYears: 12,
    consultationFee: 1500,
    bio: 'Board-certified cardiologist with expertise in preventive cardiology and heart failure management.',
    imageUrl: 'https://ui-avatars.com/api/?name=Sarah+Mitchell&background=0369a1&color=fff&size=200',
  },
  {
    name: 'Dr. James Patel',
    email: 'james.patel@docbook.com',
    specialization: 'Neurologist',
    experienceYears: 15,
    consultationFee: 1800,
    bio: 'Specializes in stroke, epilepsy, and movement disorders with 15+ years of clinical experience.',
    imageUrl: 'https://ui-avatars.com/api/?name=James+Patel&background=7c3aed&color=fff&size=200',
  },
  {
    name: 'Dr. Emily Chen',
    email: 'emily.chen@docbook.com',
    specialization: 'Dermatologist',
    experienceYears: 8,
    consultationFee: 1200,
    bio: 'Expert in medical and cosmetic dermatology, including acne, psoriasis, and skin cancer screening.',
    imageUrl: 'https://ui-avatars.com/api/?name=Emily+Chen&background=0891b2&color=fff&size=200',
  },
  {
    name: 'Dr. Robert Kumar',
    email: 'robert.kumar@docbook.com',
    specialization: 'Orthopedic',
    experienceYears: 20,
    consultationFee: 2000,
    bio: 'Orthopedic surgeon specializing in joint replacement, sports injuries, and spine care.',
    imageUrl: 'https://ui-avatars.com/api/?name=Robert+Kumar&background=b45309&color=fff&size=200',
  },
  {
    name: 'Dr. Aisha Okonkwo',
    email: 'aisha.okonkwo@docbook.com',
    specialization: 'Pediatrician',
    experienceYears: 10,
    consultationFee: 1000,
    bio: 'Dedicated pediatrician providing comprehensive care for children from birth through adolescence.',
    imageUrl: 'https://ui-avatars.com/api/?name=Aisha+Okonkwo&background=059669&color=fff&size=200',
  },
  {
    name: 'Dr. Michael Torres',
    email: 'michael.torres@docbook.com',
    specialization: 'Psychiatrist',
    experienceYears: 14,
    consultationFee: 2200,
    bio: 'Board-certified psychiatrist focusing on anxiety, depression, ADHD, and mood disorders.',
    imageUrl: 'https://ui-avatars.com/api/?name=Michael+Torres&background=dc2626&color=fff&size=200',
  },
  {
    name: 'Dr. Linda Sharma',
    email: 'linda.sharma@docbook.com',
    specialization: 'General Physician',
    experienceYears: 9,
    consultationFee: 800,
    bio: 'Family medicine physician providing holistic primary care for patients of all ages.',
    imageUrl: 'https://ui-avatars.com/api/?name=Linda+Sharma&background=d97706&color=fff&size=200',
  },
  {
    name: 'Dr. Grace Williams',
    email: 'grace.williams@docbook.com',
    specialization: 'Gynecologist',
    experienceYears: 17,
    consultationFee: 1600,
    bio: "Women's health specialist providing comprehensive obstetric and gynecological care.",
    imageUrl: 'https://ui-avatars.com/api/?name=Grace+Williams&background=9d174d&color=fff&size=200',
  },
];

// Mon-Fri 9am-5pm, slot 30min
const WEEKDAY_SCHEDULE = [1, 2, 3, 4, 5].map((day) => ({
  dayOfWeek: day,
  startTime: '09:00',
  endTime: '17:00',
  slotDuration: 30,
}));

// Sat 10am-2pm, slot 30min
const WEEKEND_SCHEDULE = {
  dayOfWeek: 6,
  startTime: '10:00',
  endTime: '14:00',
  slotDuration: 30,
};

async function seed() {
  console.log('Seeding database...');

  const adminHash = await bcrypt.hash('Admin123!', 12);
  const patientHash = await bcrypt.hash('Patient123!', 12);
  const doctorHash = await bcrypt.hash('Doctor123!', 12);

  await db
    .insert(users)
    .values([
      {
        name: 'Admin User',
        email: 'admin@docbook.com',
        passwordHash: adminHash,
        role: 'admin',
        phone: '9999999999',
      },
      {
        name: 'John Patient',
        email: 'patient@docbook.com',
        passwordHash: patientHash,
        role: 'patient',
        phone: '8888888888',
      },
    ])
    .onConflictDoNothing();

  console.log('Users seeded');

  for (const doc of DOCTOR_SEEDS) {
    const [inserted] = await db
      .insert(doctors)
      .values({ ...doc, phone: '7777777777', passwordHash: doctorHash })
      .onConflictDoNothing()
      .returning();

    if (!inserted) continue;

    const schedules = [
      ...WEEKDAY_SCHEDULE.map((s) => ({ doctorId: inserted.id, ...s })),
      { doctorId: inserted.id, ...WEEKEND_SCHEDULE },
    ];

    await db.insert(doctorSchedules).values(schedules).onConflictDoNothing();
  }

  console.log('Doctors and schedules seeded');
  console.log('\nCredentials:');
  console.log('  Admin:   admin@docbook.com / Admin123!');
  console.log('  Patient: patient@docbook.com / Patient123!');
  console.log('  Doctor:  <any seeded doctor email> / Doctor123!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
