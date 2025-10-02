import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { updateServiceSchema } from '@/lib/validations'
import { createApiHandler, requireStaff, requireAdmin, handleApiError, parseIdFromUrl } from '@/lib/api-helpers'

async function getServiceHandler(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID service requis' }, { status: 400 })
  }

  try {
    const service = await prisma.service.findUnique({
      where: { id }
    })

    if (!service) {
      return NextResponse.json({ error: 'Service non trouvé' }, { status: 404 })
    }

    return NextResponse.json(service)
  } catch (error) {
    return handleApiError(error, 'Get Service')
  }
}

async function updateServiceHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID service requis' }, { status: 400 })
  }

  try {
    // Check if code already exists (if code is being updated)
    if (data.code) {
      const existingService = await prisma.service.findFirst({
        where: { 
          code: data.code,
          id: { not: id }
        }
      })

      if (existingService) {
        return NextResponse.json(
          { error: 'Un service avec ce code existe déjà' },
          { status: 409 }
        )
      }
    }

    const service = await prisma.service.update({
      where: { id },
      data
    })

    return NextResponse.json(service)
  } catch (error) {
    return handleApiError(error, 'Update Service')
  }
}

async function deleteServiceHandler(request: NextRequest) {
  const { user, error } = await requireAdmin()
  if (error) return error

  const id = parseIdFromUrl(request.url)
  if (!id) {
    return NextResponse.json({ error: 'ID service requis' }, { status: 400 })
  }

  try {
    // Check if service is used in appointments
    const appointmentCount = await prisma.appointment.count({
      where: { serviceId: id }
    })

    if (appointmentCount > 0) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un service utilisé dans des rendez-vous' },
        { status: 400 }
      )
    }

    // Soft delete by setting isActive to false
    await prisma.service.update({
      where: { id },
      data: { isActive: false }
    })

    return NextResponse.json({ message: 'Service supprimé' })
  } catch (error) {
    return handleApiError(error, 'Delete Service')
  }
}

export const GET = getServiceHandler
export const PUT = createApiHandler(updateServiceSchema, updateServiceHandler)
export const DELETE = deleteServiceHandler
