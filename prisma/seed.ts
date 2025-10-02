import { PrismaClient, UserRole, AppointmentStatus, InvoiceStatus } from '@prisma/client'
import { hashPassword } from '../src/lib/utils'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create Admin User
  const adminPassword = await hashPassword('admin123')
  const admin = await prisma.user.upsert({
    where: { email: 'admin@cabinet-dentaire.fr' },
    update: {},
    create: {
      email: 'admin@cabinet-dentaire.fr',
      passwordHash: adminPassword,
      name: 'Administrateur',
      phone: '01 23 45 67 89',
      role: UserRole.ADMIN,
    },
  })
  console.log('✅ Admin user created')

  // Create Practitioners
  const practitioner1Password = await hashPassword('practitioner123')
  const practitioner1 = await prisma.user.upsert({
    where: { email: 'dr.martin@cabinet-dentaire.fr' },
    update: {},
    create: {
      email: 'dr.martin@cabinet-dentaire.fr',
      passwordHash: practitioner1Password,
      name: 'Dr. Martin',
      phone: '01 23 45 67 90',
      role: UserRole.PRACTITIONER,
    },
  })

  const practitioner1Profile = await prisma.practitioner.upsert({
    where: { userId: practitioner1.id },
    update: {},
    create: {
      userId: practitioner1.id,
      speciality: 'Dentisterie générale',
      color: '#5F6E8D',
    },
  })

  const practitioner2Password = await hashPassword('practitioner123')
  const practitioner2 = await prisma.user.upsert({
    where: { email: 'dr.bernard@cabinet-dentaire.fr' },
    update: {},
    create: {
      email: 'dr.bernard@cabinet-dentaire.fr',
      passwordHash: practitioner2Password,
      name: 'Dr. Bernard',
      phone: '01 23 45 67 91',
      role: UserRole.PRACTITIONER,
    },
  })

  const practitioner2Profile = await prisma.practitioner.upsert({
    where: { userId: practitioner2.id },
    update: {},
    create: {
      userId: practitioner2.id,
      speciality: 'Orthodontie',
      color: '#8B5CF6',
    },
  })
  console.log('✅ Practitioners created')

  // Create Assistant
  const assistantPassword = await hashPassword('assistant123')
  const assistant = await prisma.user.upsert({
    where: { email: 'assistant@cabinet-dentaire.fr' },
    update: {},
    create: {
      email: 'assistant@cabinet-dentaire.fr',
      passwordHash: assistantPassword,
      name: 'Marie Dubois',
      phone: '01 23 45 67 92',
      role: UserRole.ASSISTANT,
    },
  })
  console.log('✅ Assistant created')

  // Create Patient Users
  const patients = [
    {
      email: 'patient1@test.com',
      password: 'patient123',
      firstName: 'Jean',
      lastName: 'Dupont',
      phone: '06 12 34 56 78',
      birthDate: new Date('1985-03-15'),
    },
    {
      email: 'patient2@test.com',
      password: 'patient123',
      firstName: 'Marie',
      lastName: 'Martin',
      phone: '06 12 34 56 79',
      birthDate: new Date('1990-07-22'),
    },
    {
      email: 'patient3@test.com',
      password: 'patient123',
      firstName: 'Pierre',
      lastName: 'Bernard',
      phone: '06 12 34 56 80',
      birthDate: new Date('1978-11-08'),
    },
    {
      email: 'patient4@test.com',
      password: 'patient123',
      firstName: 'Sophie',
      lastName: 'Leroy',
      phone: '06 12 34 56 81',
      birthDate: new Date('1992-05-12'),
    },
    {
      email: 'patient5@test.com',
      password: 'patient123',
      firstName: 'Thomas',
      lastName: 'Moreau',
      phone: '06 12 34 56 82',
      birthDate: new Date('1987-09-30'),
    },
  ]

  const createdPatients = []
  for (const patientData of patients) {
    const patientPassword = await hashPassword(patientData.password)
    const user = await prisma.user.upsert({
      where: { email: patientData.email },
      update: {},
      create: {
        email: patientData.email,
        passwordHash: patientPassword,
        name: `${patientData.firstName} ${patientData.lastName}`,
        phone: patientData.phone,
        role: UserRole.PATIENT,
      },
    })

    const patient = await prisma.patient.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        firstName: patientData.firstName,
        lastName: patientData.lastName,
        email: patientData.email,
        phone: patientData.phone,
        birthDate: patientData.birthDate,
        allergies: Math.random() > 0.7 ? 'Pénicilline' : null,
        notes: Math.random() > 0.5 ? 'Patient régulier' : null,
      },
    })

    createdPatients.push(patient)
  }
  console.log('✅ Patients created')

  // Create Rooms
  const rooms = [
    { name: 'Salle 1 - Dr. Martin' },
    { name: 'Salle 2 - Dr. Bernard' },
    { name: 'Salle 3 - Consultation' },
    { name: 'Salle 4 - Urgences' },
  ]

  const createdRooms = []
  for (const roomData of rooms) {
    const room = await prisma.room.upsert({
      where: { name: roomData.name },
      update: {},
      create: {
        name: roomData.name,
        practitionerId: roomData.name.includes('Dr. Martin') ? practitioner1Profile.id : 
                       roomData.name.includes('Dr. Bernard') ? practitioner2Profile.id : null,
      },
    })
    createdRooms.push(room)
  }
  console.log('✅ Rooms created')

  // Create Services
  const services = [
    {
      code: 'CONS',
      name: 'Consultation',
      durationMinutes: 30,
      price: 50,
      description: 'Consultation de contrôle',
    },
    {
      code: 'CLEAN',
      name: 'Détartrage',
      durationMinutes: 45,
      price: 80,
      description: 'Nettoyage et détartrage des dents',
    },
    {
      code: 'CARIE',
      name: 'Soin carie',
      durationMinutes: 60,
      price: 120,
      description: 'Traitement d\'une carie',
    },
    {
      code: 'CROWN',
      name: 'Couronne',
      durationMinutes: 120,
      price: 500,
      description: 'Pose d\'une couronne dentaire',
    },
    {
      code: 'ORTHO',
      name: 'Consultation orthodontie',
      durationMinutes: 45,
      price: 80,
      description: 'Consultation spécialisée en orthodontie',
    },
    {
      code: 'IMPLANT',
      name: 'Implant dentaire',
      durationMinutes: 180,
      price: 1200,
      description: 'Pose d\'un implant dentaire',
    },
  ]

  const createdServices = []
  for (const serviceData of services) {
    const service = await prisma.service.upsert({
      where: { code: serviceData.code },
      update: {},
      create: serviceData,
    })
    createdServices.push(service)
  }
  console.log('✅ Services created')

  // Create Availability
  const weekdays = [1, 2, 3, 4, 5] // Monday to Friday
  const timeSlots = [
    { start: '09:00', end: '12:00' },
    { start: '14:00', end: '18:00' },
  ]

  for (const practitioner of [practitioner1Profile, practitioner2Profile]) {
    for (const weekday of weekdays) {
      for (const slot of timeSlots) {
        await prisma.availability.upsert({
          where: { 
            practitionerId_weekday: {
              practitionerId: practitioner.id,
              weekday,
            }
          },
          update: {},
          create: {
            practitionerId: practitioner.id,
            weekday,
            startTime: slot.start,
            endTime: slot.end,
          },
        })
      }
    }
  }
  console.log('✅ Availability created')

  // Create Sample Appointments
  const appointments = [
    {
      patient: createdPatients[0],
      practitioner: practitioner1Profile,
      room: createdRooms[0],
      service: createdServices[0],
      start: new Date('2024-01-15T09:00:00Z'),
      status: AppointmentStatus.CONFIRMED,
    },
    {
      patient: createdPatients[1],
      practitioner: practitioner1Profile,
      room: createdRooms[0],
      service: createdServices[1],
      start: new Date('2024-01-15T10:00:00Z'),
      status: AppointmentStatus.CONFIRMED,
    },
    {
      patient: createdPatients[2],
      practitioner: practitioner2Profile,
      room: createdRooms[1],
      service: createdServices[4],
      start: new Date('2024-01-15T14:00:00Z'),
      status: AppointmentStatus.PENDING,
    },
    {
      patient: createdPatients[3],
      practitioner: practitioner1Profile,
      room: createdRooms[2],
      service: createdServices[2],
      start: new Date('2024-01-16T09:00:00Z'),
      status: AppointmentStatus.CONFIRMED,
    },
    {
      patient: createdPatients[4],
      practitioner: practitioner2Profile,
      room: createdRooms[1],
      service: createdServices[0],
      start: new Date('2024-01-16T15:00:00Z'),
      status: AppointmentStatus.CONFIRMED,
    },
  ]

  for (const aptData of appointments) {
    const endTime = new Date(aptData.start.getTime() + aptData.service.durationMinutes * 60000)
    
    await prisma.appointment.upsert({
      where: { 
        practitionerId_start_end: {
          practitionerId: aptData.practitioner.id,
          start: aptData.start,
          end: endTime,
        }
      },
      update: {},
      create: {
        practitionerId: aptData.practitioner.id,
        patientId: aptData.patient.id,
        roomId: aptData.room.id,
        serviceId: aptData.service.id,
        start: aptData.start,
        end: endTime,
        status: aptData.status,
        notes: Math.random() > 0.5 ? 'Rendez-vous de contrôle' : null,
      },
    })
  }
  console.log('✅ Sample appointments created')

  // Create Sample Invoices
  const invoices = [
    {
      patient: createdPatients[0],
      items: [
        { service: createdServices[0], quantity: 1, unitPrice: 50 },
        { service: createdServices[1], quantity: 1, unitPrice: 80 },
      ],
      status: InvoiceStatus.ISSUED,
    },
    {
      patient: createdPatients[1],
      items: [
        { service: createdServices[2], quantity: 2, unitPrice: 120 },
      ],
      status: InvoiceStatus.PAID,
    },
    {
      patient: createdPatients[2],
      items: [
        { service: createdServices[3], quantity: 1, unitPrice: 500 },
      ],
      status: InvoiceStatus.DRAFT,
    },
  ]

  for (const invData of invoices) {
    const total = invData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
    const invoiceNumber = `FAC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
    
    const invoice = await prisma.invoice.create({
      data: {
        patientId: invData.patient.id,
        number: invoiceNumber,
        status: invData.status,
        issuedAt: invData.status !== InvoiceStatus.DRAFT ? new Date() : null,
        total,
        notes: 'Facture générée automatiquement',
        items: {
          create: invData.items.map(item => ({
            serviceId: item.service.id,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.quantity * item.unitPrice,
          })),
        },
      },
    })
  }
  console.log('✅ Sample invoices created')

  // Create Settings
  const settings = [
    { key: 'cabinet_name', value: 'Cabinet Dentaire', type: 'string' },
    { key: 'cabinet_address', value: '123 Rue de la Santé, 75001 Paris', type: 'string' },
    { key: 'cabinet_phone', value: '01 23 45 67 89', type: 'string' },
    { key: 'cabinet_email', value: 'contact@cabinet-dentaire.fr', type: 'string' },
    { key: 'appointment_reminder_days', value: '1', type: 'number' },
    { key: 'appointment_reminder_hours', value: '2', type: 'number' },
    { key: 'cancellation_deadline_hours', value: '24', type: 'number' },
  ]

  for (const setting of settings) {
    await prisma.settings.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    })
  }
  console.log('✅ Settings created')

  console.log('🎉 Database seeding completed!')
  console.log('\n📋 Test Accounts:')
  console.log('Admin: admin@cabinet-dentaire.fr / admin123')
  console.log('Practitioner 1: dr.martin@cabinet-dentaire.fr / practitioner123')
  console.log('Practitioner 2: dr.bernard@cabinet-dentaire.fr / practitioner123')
  console.log('Assistant: assistant@cabinet-dentaire.fr / assistant123')
  console.log('Patient 1: patient1@test.com / patient123')
  console.log('Patient 2: patient2@test.com / patient123')
  console.log('Patient 3: patient3@test.com / patient123')
  console.log('Patient 4: patient4@test.com / patient123')
  console.log('Patient 5: patient5@test.com / patient123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
