import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/utils'
import { registerSchema } from '@/lib/validations'
import { createApiHandler } from '@/lib/api-helpers'

async function registerHandler(data: any, request: NextRequest) {
  const { email, password, name, phone, role } = data

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  })

  if (existingUser) {
    return NextResponse.json(
      { error: 'Un utilisateur avec cet email existe déjà' },
      { status: 409 }
    )
  }

  // Hash password
  const passwordHash = await hashPassword(password)

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      phone,
      role,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    }
  })

  return NextResponse.json(user, { status: 201 })
}

export const POST = createApiHandler(registerSchema, registerHandler)
