import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { icalService } from '@/lib/ical'
import { requireStaff, handleApiError, parseIdFromUrl } from '@/lib/api-helpers'

export async function GET(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID praticien requis' }, { status: 400 })
  }

  try {
    // Get practitioner
    const practitioner = await prisma.practitioner.findUnique({
      where: { id },
      include: {
        user: true,
      }
    })

    if (!practitioner) {
      return NextResponse.json({ error: 'Praticien non trouvé' }, { status: 404 })
    }

    // Get appointments for the next 3 months
    const startDate = new Date()
    const endDate = new Date()
    endDate.setMonth(endDate.getMonth() + 3)

    const appointments = await prisma.appointment.findMany({
      where: {
        practitionerId: id,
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
    const icsContent = icalService.generatePractitionerCalendar(practitioner, appointments)

    // Return ICS file
    return new NextResponse(icsContent, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="planning-${practitioner.user.name?.replace(/\s+/g, '-').toLowerCase()}.ics"`,
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    })
  } catch (error) {
    return handleApiError(error, 'Generate Practitioner ICS')
  }
}
