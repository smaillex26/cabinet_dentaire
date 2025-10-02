import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createServiceSchema } from '@/lib/validations'
import { createApiHandler, requireStaff, handleApiError } from '@/lib/api-helpers'

async function createServiceHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { code, name, durationMinutes, price, description } = data

  try {
    // Check if code already exists
    const existingService = await prisma.service.findUnique({
      where: { code }
    })

    if (existingService) {
      return NextResponse.json(
        { error: 'Un service avec ce code existe déjà' },
        { status: 409 }
      )
    }

    const service = await prisma.service.create({
      data: {
        code,
        name,
        durationMinutes,
        price,
        description,
      }
    })

    return NextResponse.json(service, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'Create Service')
  }
}

async function getServicesHandler(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json(services)
  } catch (error) {
    return handleApiError(error, 'Get Services')
  }
}

export const POST = createApiHandler(createServiceSchema, createServiceHandler)
export const GET = getServicesHandler
