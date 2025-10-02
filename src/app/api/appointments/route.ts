import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createAppointmentSchema, getAppointmentsQuerySchema } from '@/lib/validations'
import { createApiHandler, createQueryHandler, requireStaff, handleApiError } from '@/lib/api-helpers'

async function createAppointmentHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { practitionerId, patientId, roomId, serviceId, start, notes } = data

  try {
    // Get service to calculate end time
    const service = await prisma.service.findUnique({
      where: { id: serviceId }
    })

    if (!service) {
      return NextResponse.json({ error: 'Service non trouvé' }, { status: 404 })
    }

    const startDate = new Date(start)
    const endDate = new Date(startDate.getTime() + service.durationMinutes * 60000)

    // Check for overlapping appointments
    const overlappingAppointment = await prisma.appointment.findFirst({
      where: {
        practitionerId,
        start: { lt: endDate },
        end: { gt: startDate },
        status: { not: 'CANCELLED' }
      }
    })

    if (overlappingAppointment) {
      return NextResponse.json(
        { error: 'Conflit de planning détecté' },
        { status: 409 }
      )
    }

    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        practitionerId,
        patientId,
        roomId,
        serviceId,
        start: startDate,
        end: endDate,
        notes,
      },
      include: {
        practitioner: {
          include: { user: true }
        },
        patient: {
          include: { user: true }
        },
        service: true,
        room: true,
      }
    })

    return NextResponse.json(appointment, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'Create Appointment')
  }
}

async function getAppointmentsHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { from, to, practitionerId, patientId, status } = data

  try {
    const where: any = {}

    if (from || to) {
      where.start = {}
      if (from) where.start.gte = new Date(from)
      if (to) where.start.lte = new Date(to)
    }

    if (practitionerId) where.practitionerId = practitionerId
    if (patientId) where.patientId = patientId
    if (status) where.status = status

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        practitioner: {
          include: { user: true }
        },
        patient: {
          include: { user: true }
        },
        service: true,
        room: true,
      },
      orderBy: { start: 'asc' }
    })

    return NextResponse.json(appointments)
  } catch (error) {
    return handleApiError(error, 'Get Appointments')
  }
}

export const POST = createApiHandler(createAppointmentSchema, createAppointmentHandler)
export const GET = createQueryHandler(getAppointmentsQuerySchema, getAppointmentsHandler)
