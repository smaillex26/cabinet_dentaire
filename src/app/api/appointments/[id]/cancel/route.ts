import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cancelAppointmentSchema } from '@/lib/validations'
import { createApiHandler, requireStaff, handleApiError, parseIdFromUrl } from '@/lib/api-helpers'

async function cancelAppointmentHandler(data: any, request: NextRequest) {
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
        patient: true,
        practitioner: {
          include: { user: true }
        }
      }
    })

    if (!appointment) {
      return NextResponse.json({ error: 'Rendez-vous non trouvé' }, { status: 404 })
    }

    if (appointment.status === 'CANCELLED') {
      return NextResponse.json({ error: 'Rendez-vous déjà annulé' }, { status: 400 })
    }

    // Update appointment status
    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        notes: data.reason ? `${appointment.notes || ''}\n\nAnnulé: ${data.reason}`.trim() : appointment.notes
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

    // TODO: Send cancellation notification to patient
    // await sendCancellationNotification(updatedAppointment)

    return NextResponse.json(updatedAppointment)
  } catch (error) {
    return handleApiError(error, 'Cancel Appointment')
  }
}

export const POST = createApiHandler(cancelAppointmentSchema, cancelAppointmentHandler)
