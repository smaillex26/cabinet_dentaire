import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { pdfService } from '@/lib/pdf'
import { requireStaff, handleApiError, parseIdFromUrl } from '@/lib/api-helpers'

export async function GET(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID facture requis' }, { status: 400 })
  }

  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        patient: {
          include: { user: true }
        },
        items: {
          include: {
            service: true
          }
        }
      }
    })

    if (!invoice) {
      return NextResponse.json({ error: 'Facture non trouvée' }, { status: 404 })
    }

    // Generate PDF
    const pdfBuffer = await pdfService.generateInvoicePDF(invoice)

    // Return PDF
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="facture-${invoice.number}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    return handleApiError(error, 'Generate Invoice PDF')
  }
}
