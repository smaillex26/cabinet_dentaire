import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateAppointmentSchema, cancelAppointmentSchema } from '@/lib/validations'
import { createApiHandler, requireStaff, handleApiError, parseIdFromUrl } from '@/lib/api-helpers'

async function getAppointmentHandler(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID rendez-vous requis' }, { status: 400 })
  }

  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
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

    if (!appointment) {
      return NextResponse.json({ error: 'Rendez-vous non trouvé' }, { status: 404 })
    }

    return NextResponse.json(appointment)
  } catch (error) {
    return handleApiError(error, 'Get Appointment')
  }
}

async function updateAppointmentHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID rendez-vous requis' }, { status: 400 })
  }

  try {
    const { roomId, serviceId, start, status, notes } = data

    // Get current appointment
    const currentAppointment = await prisma.appointment.findUnique({
      where: { id }
    })

    if (!currentAppointment) {
      return NextResponse.json({ error: 'Rendez-vous non trouvé' }, { status: 404 })
    }

    let endDate = currentAppointment.end

    // If start time or service changed, recalculate end time
    if (start || serviceId) {
      const service = await prisma.service.findUnique({
        where: { id: serviceId || currentAppointment.serviceId }
      })

      if (service) {
        const startDate = start ? new Date(start) : currentAppointment.start
        endDate = new Date(startDate.getTime() + service.durationMinutes * 60000)
      }
    }

    // Check for overlapping appointments (excluding current one)
    if (start || serviceId) {
      const overlappingAppointment = await prisma.appointment.findFirst({
        where: {
          practitionerId: currentAppointment.practitionerId,
          start: { lt: endDate },
          end: { gt: start || currentAppointment.start },
          status: { not: 'CANCELLED' },
          id: { not: id }
        }
      })

      if (overlappingAppointment) {
        return NextResponse.json(
          { error: 'Conflit de planning détecté' },
          { status: 409 }
        )
      }
    }

    // Update appointment
    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        ...(roomId && { roomId }),
        ...(serviceId && { serviceId }),
        ...(start && { start: new Date(start), end: endDate }),
        ...(status && { status }),
        ...(notes !== undefined && { notes }),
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

    return NextResponse.json(appointment)
  } catch (error) {
    return handleApiError(error, 'Update Appointment')
  }
}

async function deleteAppointmentHandler(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID rendez-vous requis' }, { status: 400 })
  }

  try {
    await prisma.appointment.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Rendez-vous supprimé' })
  } catch (error) {
    return handleApiError(error, 'Delete Appointment')
  }
}

export const GET = getAppointmentHandler
export const PUT = createApiHandler(updateAppointmentSchema, updateAppointmentHandler)
export const DELETE = deleteAppointmentHandler
