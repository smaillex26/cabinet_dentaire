import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { icalService } from '@/lib/ical'
import { requireAuth } from '@/lib/api-helpers'

export async function GET(request: NextRequest) {
  const { user, error } = await requireAuth()
  if (error) return error

  // Only patients can access this endpoint
  if (user.role !== 'PATIENT') {
    return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 })
  }

  try {
    // Get patient
    const patient = await prisma.patient.findFirst({
      where: { userId: user.id },
      include: {
        user: true,
      }
    })

    if (!patient) {
      return NextResponse.json({ error: 'Patient non trouvé' }, { status: 404 })
    }

    // Get appointments for the next 6 months
    const startDate = new Date()
    const endDate = new Date()
    endDate.setMonth(endDate.getMonth() + 6)

    const appointments = await prisma.appointment.findMany({
      where: {
        patientId: patient.id,
        start: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          not: 'CANCELLED'
        }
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
      },
      orderBy: { start: 'asc' }
    })

    // Generate ICS content
    const icsContent = icalService.generatePatientCalendar(patient, appointments)

    // Return ICS file
    return new NextResponse(icsContent, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="mes-rdv-${patient.firstName.toLowerCase()}-${patient.lastName.toLowerCase()}.ics"`,
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    })
  } catch (error) {
    console.error('Error generating patient calendar:', error)
    return NextResponse.json({ error: 'Erreur interne du serveur' }, { status: 500 })
  }
}
