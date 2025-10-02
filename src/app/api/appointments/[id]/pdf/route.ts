import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pdfService } from '@/lib/pdf'
import { requireStaff, handleApiError, parseIdFromUrl } from '@/lib/api-helpers'

export async function GET(request: NextRequest) {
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

    // Generate PDF
    const pdfBuffer = await pdfService.generateAppointmentPDF(appointment)

    // Return PDF
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="rdv-${appointment.id}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    return handleApiError(error, 'Generate Appointment PDF')
  }
}
