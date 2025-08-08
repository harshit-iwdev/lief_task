const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample users (doctors)
  const doctor1 = await prisma.user.upsert({
    where: { email: 'dr.smith@nhs.uk' },
    update: {},
    create: {
      email: 'dr.smith@nhs.uk',
      nhsNumber: 'SMITH123456',
      firstName: 'John',
      lastName: 'Smith',
      role: 'DOCTOR',
      hospital: 'St. Thomas Hospital',
      department: 'Cardiology',
    },
  });

  const doctor2 = await prisma.user.upsert({
    where: { email: 'dr.jones@nhs.uk' },
    update: {},
    create: {
      email: 'dr.jones@nhs.uk',
      nhsNumber: 'JONES789012',
      firstName: 'Sarah',
      lastName: 'Jones',
      role: 'DOCTOR',
      hospital: 'St. Thomas Hospital',
      department: 'Emergency Medicine',
    },
  });

  // Create sample patients
  const patient1 = await prisma.patient.upsert({
    where: { nhsNumber: '1234567890' },
    update: {},
    create: {
      nhsNumber: '1234567890',
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: new Date('1985-03-15'),
      gender: 'MALE',
      address: '123 Main Street, London, SW1A 1AA',
      phoneNumber: '020 7123 4567',
      email: 'john.doe@email.com',
    },
  });

  const patient2 = await prisma.patient.upsert({
    where: { nhsNumber: '0987654321' },
    update: {},
    create: {
      nhsNumber: '0987654321',
      firstName: 'Jane',
      lastName: 'Smith',
      dateOfBirth: new Date('1990-07-22'),
      gender: 'FEMALE',
      address: '456 Oak Avenue, London, W1A 1AA',
      phoneNumber: '020 7654 3210',
      email: 'jane.smith@email.com',
    },
  });

  // Create sample notes
  const note1 = await prisma.note.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      title: 'Initial Consultation - Chest Pain',
      content: `Patient presents with chest pain for the past 2 days. Pain is described as pressure-like, radiating to left arm. No shortness of breath or sweating. Patient has history of hypertension and diabetes.

Vital signs:
- BP: 140/90 mmHg
- HR: 88 bpm
- Temp: 36.8°C
- O2 Sat: 98%

Assessment: Possible angina. Recommend ECG and cardiac enzymes.`,
      noteType: 'MANUAL',
      status: 'PUBLISHED',
      priority: 'HIGH',
      tags: ['cardiology', 'chest-pain', 'consultation'],
    },
  });

  const note2 = await prisma.note.create({
    data: {
      patientId: patient2.id,
      doctorId: doctor2.id,
      title: 'Emergency Department Visit - Fall',
      content: `Patient brought in by ambulance following fall at home. Patient reports slipping on wet bathroom floor. No loss of consciousness. Pain in right hip and wrist.

Examination:
- Right hip: Tenderness, limited range of motion
- Right wrist: Swelling, deformity
- X-rays ordered for both areas

Treatment: Pain management with paracetamol and ibuprofen.`,
      noteType: 'MANUAL',
      status: 'PUBLISHED',
      priority: 'MEDIUM',
      tags: ['emergency', 'fall', 'trauma'],
    },
  });

  const note3 = await prisma.note.create({
    data: {
      patientId: patient1.id,
      doctorId: doctor1.id,
      title: 'Follow-up - Cardiac Assessment',
      content: `Follow-up appointment after initial consultation. ECG shows normal sinus rhythm. Cardiac enzymes within normal limits. Patient reports improvement in chest pain symptoms.

Plan:
- Continue current medications
- Lifestyle modifications advised
- Follow-up in 3 months
- Refer to cardiac rehabilitation program`,
      noteType: 'MANUAL',
      status: 'DRAFT',
      priority: 'MEDIUM',
      tags: ['follow-up', 'cardiology', 'assessment'],
    },
  });

  // Create sample documents (for OCR demonstration)
  const document1 = await prisma.document.create({
    data: {
      noteId: note1.id,
      fileName: 'chest_pain_scan.pdf',
      filePath: '/uploads/chest_pain_scan.pdf',
      fileSize: 2048576, // 2MB
      mimeType: 'application/pdf',
      originalText: 'Patient presents with chest pain for the past 2 days. Pain is described as pressure-like, radiating to left arm...',
      confidence: 0.92,
      isProcessed: true,
    },
  });

  // Create sample audit logs
  await prisma.auditLog.createMany({
    data: [
      {
        userId: doctor1.id,
        noteId: note1.id,
        action: 'CREATE',
        details: { noteType: 'MANUAL', priority: 'HIGH' },
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      {
        userId: doctor2.id,
        noteId: note2.id,
        action: 'CREATE',
        details: { noteType: 'MANUAL', priority: 'MEDIUM' },
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      },
      {
        userId: doctor1.id,
        noteId: note1.id,
        action: 'READ',
        details: { timestamp: new Date().toISOString() },
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    ],
  });

  console.log('✅ Database seeded successfully!');
  console.log(`Created ${await prisma.user.count()} users`);
  console.log(`Created ${await prisma.patient.count()} patients`);
  console.log(`Created ${await prisma.note.count()} notes`);
  console.log(`Created ${await prisma.document.count()} documents`);
  console.log(`Created ${await prisma.auditLog.count()} audit logs`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 