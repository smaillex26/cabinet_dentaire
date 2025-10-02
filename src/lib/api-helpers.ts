import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { UserRole } from '@prisma/client'
import { ZodError, ZodSchema, z } from 'zod'

export function createApiHandler<T extends ZodSchema>(
  schema: T,
  handler: (data: z.infer<T>, request: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    try {
      const body = await request.json()
      const validatedData = schema.parse(body)
      
      return await handler(validatedData, request)
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: 'Données invalides', details: error.errors },
          { status: 400 }
        )
      }
      
      console.error('API Error:', error)
      return NextResponse.json(
        { error: 'Erreur interne du serveur' },
        { status: 500 }
      )
    }
  }
}

export function createQueryHandler<T extends ZodSchema>(
  schema: T,
  handler: (data: z.infer<T>, request: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    try {
      const { searchParams } = new URL(request.url)
      const query = Object.fromEntries(searchParams.entries())
      const validatedData = schema.parse(query)
      
      return await handler(validatedData, request)
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: 'Paramètres de requête invalides', details: error.errors },
          { status: 400 }
        )
      }
      
      console.error('API Error:', error)
      return NextResponse.json(
        { error: 'Erreur interne du serveur' },
        { status: 500 }
      )
    }
  }
}

export async function requireAuth(
  allowedRoles?: UserRole[]
): Promise<{ user: any; error?: NextResponse }> {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }
  }
  
  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return {
      user: null,
      error: NextResponse.json(
        { error: 'Accès non autorisé' },
        { status: 403 }
      )
    }
  }
  
  return { user: session.user }
}

export async function requireRole(role: UserRole) {
  return requireAuth([role])
}

export async function requireAdmin() {
  return requireRole('ADMIN')
}

export async function requirePractitioner() {
  return requireAuth(['ADMIN', 'PRACTITIONER'])
}

export async function requireStaff() {
  return requireAuth(['ADMIN', 'PRACTITIONER', 'ASSISTANT'])
}

export function handleApiError(error: any, context: string = 'API') {
  console.error(`${context} Error:`, error)
  
  if (error.code === 'P2002') {
    return NextResponse.json(
      { error: 'Cette ressource existe déjà' },
      { status: 409 }
    )
  }
  
  if (error.code === 'P2025') {
    return NextResponse.json(
      { error: 'Ressource non trouvée' },
      { status: 404 }
    )
  }
  
  return NextResponse.json(
    { error: 'Erreur interne du serveur' },
    { status: 500 }
  )
}

export function createSuccessResponse(data: any, status: number = 200) {
  return NextResponse.json(data, { status })
}

export function createErrorResponse(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function parseIdFromUrl(url: string): string | null {
  const match = url.match(/\/([^\/]+)$/)
  return match ? match[1] : null
}

export function validateAppointmentOverlap(
  practitionerId: string,
  start: Date,
  end: Date,
  excludeId?: string
): Promise<boolean> {
  // This will be implemented in the appointment service
  return Promise.resolve(true)
}

export function sanitizeHtml(html: string): string {
  // Basic HTML sanitization - in production, use a proper library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
}

export function generatePaginationMeta(page: number, limit: number, total: number) {
  const totalPages = Math.ceil(total / limit)
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  }
}

export function parseDateRange(from?: string, to?: string) {
  const start = from ? new Date(from) : new Date()
  const end = to ? new Date(to) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  
  return { start, end }
}

export function validateTimeSlot(startTime: string, endTime: string): boolean {
  const start = new Date(`2000-01-01T${startTime}:00`)
  const end = new Date(`2000-01-01T${endTime}:00`)
  
  return start < end
}

export function formatTimeForDatabase(time: string): string {
  return time.padStart(5, '0') // Ensure HH:MM format
}

export function parseTimeFromDatabase(time: string): string {
  return time.substring(0, 5) // Extract HH:MM
}
