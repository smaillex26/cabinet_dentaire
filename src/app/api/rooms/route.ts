import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createRoomSchema } from '@/lib/validations'
import { createApiHandler, requireStaff, handleApiError } from '@/lib/api-helpers'

async function createRoomHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { name, practitionerId } = data

  try {
    const room = await prisma.room.create({
      data: {
        name,
        practitionerId,
      },
      include: {
        practitioner: {
          include: { user: true }
        }
      }
    })

    return NextResponse.json(room, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'Create Room')
  }
}

async function getRoomsHandler(request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  try {
    const rooms = await prisma.room.findMany({
      include: {
        practitioner: {
          include: { user: true }
        }
      },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json(rooms)
  } catch (error) {
    return handleApiError(error, 'Get Rooms')
  }
}

export const POST = createApiHandler(createRoomSchema, createRoomHandler)
export const GET = getRoomsHandler
