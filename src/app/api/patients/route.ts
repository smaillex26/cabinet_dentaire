import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createPatientSchema, getPatientsQuerySchema } from '@/lib/validations'
import { createApiHandler, createQueryHandler, requireStaff } from '@/lib/api-helpers'

async function createPatientHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { firstName, lastName, email, phone, birthDate, allergies, notes, createAccount } = data

  // Create patient
  const patient = await prisma.patient.create({
    data: {
      firstName,
      lastName,
      email,
      phone,
      birthDate: birthDate ? new Date(birthDate) : null,
      allergies,
      notes,
    },
    include: {
      user: true,
    }
  })

  // Create user account if requested
  if (createAccount && email) {
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (!existingUser) {
      const { hashPassword } = await import('@/lib/utils')
      const passwordHash = await hashPassword('temporary-password') // Should be sent via email

      const user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          name: `${firstName} ${lastName}`,
          phone,
          role: 'PATIENT',
        }
      })

      // Link patient to user
      await prisma.patient.update({
        where: { id: patient.id },
        data: { userId: user.id }
      })
    }
  }

  return NextResponse.json(patient, { status: 201 })
}

async function getPatientsHandler(data: any, request: NextRequest) {
  const { user, error } = await requireStaff()
  if (error) return error

  const { search, page = 1, limit = 20 } = data
  const skip = (page - 1) * limit

  const where = search ? {
    OR: [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
    ]
  } : {}

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      include: {
        user: true,
        appointments: {
          take: 5,
          orderBy: { start: 'desc' },
          include: {
            service: true,
            practitioner: {
              include: { user: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.patient.count({ where })
  ])

  return NextResponse.json({
    patients,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    }
  })
}

export const POST = createApiHandler(createPatientSchema, createPatientHandler)
export const GET = createQueryHandler(getPatientsQuerySchema, getPatientsHandler)
