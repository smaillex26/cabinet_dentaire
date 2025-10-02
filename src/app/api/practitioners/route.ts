import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createPractitionerSchema } from '@/lib/validations'
import { createApiHandler, requireAdmin, handleApiError } from '@/lib/api-helpers'

async function createPractitionerHandler(data: any, request: NextRequest) {
  const { user, error } = await requireAdmin()
  if (error) return error

  const { userId, speciality, color } = data

  try {
    // Check if user exists and has correct role
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
    }

    if (user.role !== 'PRACTITIONER') {
      return NextResponse.json(
        { error: 'L\'utilisateur doit avoir le rôle PRACTITIONER' },
        { status: 400 }
      )
    }

    // Check if practitioner already exists for this user
    const existingPractitioner = await prisma.practitioner.findUnique({
      where: { userId }
    })

    if (existingPractitioner) {
      return NextResponse.json(
        { error: 'Un profil praticien existe déjà pour cet utilisateur' },
        { status: 409 }
      )
    }

    const practitioner = await prisma.practitioner.create({
      data: {
        userId,
        speciality,
        color,
      },
      include: {
        user: true,
      }
    })

    return NextResponse.json(practitioner, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'Create Practitioner')
  }
}

async function getPractitionersHandler(request: NextRequest) {
  const { user, error } = await requireAdmin()
  if (error) return error

  try {
    const practitioners = await prisma.practitioner.findMany({
      include: {
        user: true,
        availability: true,
      },
      orderBy: {
        user: {
          name: 'asc'
        }
      }
    })

    return NextResponse.json(practitioners)
  } catch (error) {
    return handleApiError(error, 'Get Practitioners')
  }
}

export const POST = createApiHandler(createPractitionerSchema, createPractitionerHandler)
export const GET = getPractitionersHandler
