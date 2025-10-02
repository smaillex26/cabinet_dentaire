import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createInvoiceSchema, getInvoicesQuerySchema } from '@/lib/validations'
import { generateInvoiceNumber } from '@/lib/utils'
import { createApiHandler, createQueryHandler, requireStaff, handleApiError } from '@/lib/api-helpers'

async function createInvoiceHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { patientId, items, notes, dueAt } = data

  try {
    // Calculate total
    let total = 0
    const invoiceItems = []

    for (const item of items) {
      const service = await prisma.service.findUnique({
        where: { id: item.serviceId }
      })

      if (!service) {
        return NextResponse.json(
          { error: `Service non trouvé: ${item.serviceId}` },
          { status: 404 }
        )
      }

      const itemTotal = item.quantity * item.unitPrice
      total += itemTotal

      invoiceItems.push({
        serviceId: item.serviceId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: itemTotal,
      })
    }

    // Generate invoice number
    const number = generateInvoiceNumber()

    // Create invoice with items
    const invoice = await prisma.invoice.create({
      data: {
        patientId,
        number,
        total,
        notes,
        dueAt: dueAt ? new Date(dueAt) : null,
        items: {
          create: invoiceItems
        }
      },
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

    return NextResponse.json(invoice, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'Create Invoice')
  }
}

async function getInvoicesHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { patientId, status, page = 1, limit = 20 } = data
  const skip = (page - 1) * limit

  try {
    const where: any = {}
    if (patientId) where.patientId = patientId
    if (status) where.status = status

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: {
          patient: {
            include: { user: true }
          },
          items: {
            include: {
              service: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.invoice.count({ where })
    ])

    return NextResponse.json({
      invoices,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    return handleApiError(error, 'Get Invoices')
  }
}

export const POST = createApiHandler(createInvoiceSchema, createInvoiceHandler)
export const GET = createQueryHandler(getInvoicesQuerySchema, getInvoicesHandler)
