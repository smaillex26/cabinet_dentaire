import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updatePatientSchema } from '@/lib/validations'
import { createApiHandler, requireStaff, requireAdmin, handleApiError, parseIdFromUrl } from '@/lib/api-helpers'

async function getPatientHandler(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID patient requis' }, { status: 400 })
  }

  try {
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        user: true,
        appointments: {
          include: {
            service: true,
            practitioner: {
              include: { user: true }
            },
            room: true,
          },
          orderBy: { start: 'desc' }
        },
        invoices: {
          include: {
            items: {
              include: {
                service: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        documents: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!patient) {
      return NextResponse.json({ error: 'Patient non trouvé' }, { status: 404 })
    }

    return NextResponse.json(patient)
  } catch (error) {
    return handleApiError(error, 'Get Patient')
  }
}

async function updatePatientHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID patient requis' }, { status: 400 })
  }

  try {
    const patient = await prisma.patient.update({
      where: { id },
      data: {
        ...data,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
      },
      include: {
        user: true,
      }
    })

    return NextResponse.json(patient)
  } catch (error) {
    return handleApiError(error, 'Update Patient')
  }
}

async function deletePatientHandler(request: NextRequest) {
  const { user, error } = await requireAdmin()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID patient requis' }, { status: 400 })
  }

  try {
    await prisma.patient.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Patient supprimé' })
  } catch (error) {
    return handleApiError(error, 'Delete Patient')
  }
}

export const GET = getPatientHandler
export const PUT = createApiHandler(updatePatientSchema, updatePatientHandler)
export const DELETE = deletePatientHandler
