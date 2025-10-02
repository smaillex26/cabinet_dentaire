import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { prisma } from '@/lib/prisma'
import { AppointmentStatus } from '@prisma/client'

describe('Appointment Logic', () => {
  beforeEach(async () => {
    // Clean up test data
    await prisma.appointment.deleteMany()
    await prisma.service.deleteMany()
    await prisma.room.deleteMany()
    await prisma.practitioner.deleteMany()
    await prisma.patient.deleteMany()
    await prisma.user.deleteMany()
  })

  afterEach(async () => {
    // Clean up after each test
    await prisma.appointment.deleteMany()
    await prisma.service.deleteMany()
    await prisma.room.deleteMany()
    await prisma.practitioner.deleteMany()
    await prisma.patient.deleteMany()
    await prisma.user.deleteMany()
  })

  it('should prevent overlapping appointments for the same practitioner', async () => {
    // Create test data
    const practitioner = await prisma.user.create({
      data: {
        email: 'practitioner@test.com',
        passwordHash: 'hashed-password',
        name: 'Dr. Test',
        role: 'PRACTITIONER',
      },
    })

    const practitionerProfile = await prisma.practitioner.create({
      data: {
        userId: practitioner.id,
        speciality: 'General',
      },
    })

    const patient = await prisma.patient.create({
      data: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@test.com',
      },
    })

    const room = await prisma.room.create({
      data: {
        name: 'Salle 1',
      },
    })

    const service = await prisma.service.create({
      data: {
        code: 'CONS',
        name: 'Consultation',
        durationMinutes: 30,
        price: 50,
      },
    })

    const startTime = new Date('2024-01-15T10:00:00Z')
    const endTime = new Date('2024-01-15T10:30:00Z')

    // Create first appointment
    const appointment1 = await prisma.appointment.create({
      data: {
        practitionerId: practitionerProfile.id,
        patientId: patient.id,
        roomId: room.id,
        serviceId: service.id,
        start: startTime,
        end: endTime,
        status: 'CONFIRMED',
      },
    })

    // Try to create overlapping appointment
    const overlappingStart = new Date('2024-01-15T10:15:00Z')
    const overlappingEnd = new Date('2024-01-15T10:45:00Z')

    try {
      await prisma.appointment.create({
        data: {
          practitionerId: practitionerProfile.id,
          patientId: patient.id,
          roomId: room.id,
          serviceId: service.id,
          start: overlappingStart,
          end: overlappingEnd,
          status: 'CONFIRMED',
        },
      })
      
      // Should not reach here
      expect.fail('Overlapping appointment should not be created')
    } catch (error: any) {
      // Should fail due to unique constraint
      expect(error.code).toBe('P2002')
    }

    // Verify only one appointment exists
    const appointments = await prisma.appointment.findMany({
      where: { practitionerId: practitionerProfile.id },
    })
    expect(appointments).toHaveLength(1)
  })

  it('should allow appointments for different practitioners at the same time', async () => {
    // Create two practitioners
    const practitioner1 = await prisma.user.create({
      data: {
        email: 'practitioner1@test.com',
        passwordHash: 'hashed-password',
        name: 'Dr. Test 1',
        role: 'PRACTITIONER',
      },
    })

    const practitioner2 = await prisma.user.create({
      data: {
        email: 'practitioner2@test.com',
        passwordHash: 'hashed-password',
        name: 'Dr. Test 2',
        role: 'PRACTITIONER',
      },
    })

    const practitionerProfile1 = await prisma.practitioner.create({
      data: {
        userId: practitioner1.id,
        speciality: 'General',
      },
    })

    const practitionerProfile2 = await prisma.practitioner.create({
      data: {
        userId: practitioner2.id,
        speciality: 'General',
      },
    })

    const patient = await prisma.patient.create({
      data: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@test.com',
      },
    })

    const room = await prisma.room.create({
      data: {
        name: 'Salle 1',
      },
    })

    const service = await prisma.service.create({
      data: {
        code: 'CONS',
        name: 'Consultation',
        durationMinutes: 30,
        price: 50,
      },
    })

    const startTime = new Date('2024-01-15T10:00:00Z')
    const endTime = new Date('2024-01-15T10:30:00Z')

    // Create appointments for both practitioners at the same time
    const appointment1 = await prisma.appointment.create({
      data: {
        practitionerId: practitionerProfile1.id,
        patientId: patient.id,
        roomId: room.id,
        serviceId: service.id,
        start: startTime,
        end: endTime,
        status: 'CONFIRMED',
      },
    })

    const appointment2 = await prisma.appointment.create({
      data: {
        practitionerId: practitionerProfile2.id,
        patientId: patient.id,
        roomId: room.id,
        serviceId: service.id,
        start: startTime,
        end: endTime,
        status: 'CONFIRMED',
      },
    })

    // Both appointments should be created successfully
    expect(appointment1.id).toBeDefined()
    expect(appointment2.id).toBeDefined()
    expect(appointment1.practitionerId).not.toBe(appointment2.practitionerId)
  })

  it('should allow cancelled appointments to overlap', async () => {
    // Create test data
    const practitioner = await prisma.user.create({
      data: {
        email: 'practitioner@test.com',
        passwordHash: 'hashed-password',
        name: 'Dr. Test',
        role: 'PRACTITIONER',
      },
    })

    const practitionerProfile = await prisma.practitioner.create({
      data: {
        userId: practitioner.id,
        speciality: 'General',
      },
    })

    const patient = await prisma.patient.create({
      data: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@test.com',
      },
    })

    const room = await prisma.room.create({
      data: {
        name: 'Salle 1',
      },
    })

    const service = await prisma.service.create({
      data: {
        code: 'CONS',
        name: 'Consultation',
        durationMinutes: 30,
        price: 50,
      },
    })

    const startTime = new Date('2024-01-15T10:00:00Z')
    const endTime = new Date('2024-01-15T10:30:00Z')

    // Create cancelled appointment
    const cancelledAppointment = await prisma.appointment.create({
      data: {
        practitionerId: practitionerProfile.id,
        patientId: patient.id,
        roomId: room.id,
        serviceId: service.id,
        start: startTime,
        end: endTime,
        status: 'CANCELLED',
      },
    })

    // Create new appointment at the same time
    const newAppointment = await prisma.appointment.create({
      data: {
        practitionerId: practitionerProfile.id,
        patientId: patient.id,
        roomId: room.id,
        serviceId: service.id,
        start: startTime,
        end: endTime,
        status: 'CONFIRMED',
      },
    })

    // Both appointments should exist
    expect(cancelledAppointment.status).toBe('CANCELLED')
    expect(newAppointment.status).toBe('CONFIRMED')
  })
})
