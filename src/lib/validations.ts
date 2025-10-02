import { z } from 'zod'

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  phone: z.string().optional(),
  role: z.enum(['ADMIN', 'PRACTITIONER', 'ASSISTANT', 'PATIENT']),
})

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Le mot de passe est requis'),
})

export const resetPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
})

export const confirmResetPasswordSchema = z.object({
  token: z.string().min(1, 'Token requis'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
})

// Patient schemas
export const createPatientSchema = z.object({
  firstName: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  lastName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide').optional(),
  phone: z.string().optional(),
  birthDate: z.string().optional(),
  allergies: z.string().optional(),
  notes: z.string().optional(),
  createAccount: z.boolean().optional(),
})

export const updatePatientSchema = createPatientSchema.partial()

// Practitioner schemas
export const createPractitionerSchema = z.object({
  userId: z.string().min(1, 'Utilisateur requis'),
  speciality: z.string().optional(),
  color: z.string().optional(),
})

export const updatePractitionerSchema = createPractitionerSchema.partial().omit({ userId: true })

// Service schemas
export const createServiceSchema = z.object({
  code: z.string().min(1, 'Code requis'),
  name: z.string().min(2, 'Nom requis'),
  durationMinutes: z.number().min(15, 'Durée minimale de 15 minutes'),
  price: z.number().min(0, 'Prix doit être positif'),
  description: z.string().optional(),
})

export const updateServiceSchema = createServiceSchema.partial()

// Room schemas
export const createRoomSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  practitionerId: z.string().optional(),
})

export const updateRoomSchema = createRoomSchema.partial()

// Appointment schemas
export const createAppointmentSchema = z.object({
  practitionerId: z.string().min(1, 'Praticien requis'),
  patientId: z.string().min(1, 'Patient requis'),
  roomId: z.string().min(1, 'Salle requise'),
  serviceId: z.string().min(1, 'Service requis'),
  start: z.string().datetime('Date/heure invalide'),
  notes: z.string().optional(),
})

export const updateAppointmentSchema = z.object({
  roomId: z.string().optional(),
  serviceId: z.string().optional(),
  start: z.string().datetime().optional(),
  status: z.enum(['CONFIRMED', 'PENDING', 'CANCELLED', 'NO_SHOW']).optional(),
  notes: z.string().optional(),
})

export const cancelAppointmentSchema = z.object({
  reason: z.string().optional(),
})

// Availability schemas
export const createAvailabilitySchema = z.object({
  practitionerId: z.string().min(1, 'Praticien requis'),
  weekday: z.number().min(0).max(6, 'Jour de la semaine invalide'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format horaire invalide (HH:MM)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format horaire invalide (HH:MM)'),
})

export const updateAvailabilitySchema = createAvailabilitySchema.partial().omit({ practitionerId: true })

// Block schemas
export const createBlockSchema = z.object({
  practitionerId: z.string().min(1, 'Praticien requis'),
  start: z.string().datetime('Date/heure de début invalide'),
  end: z.string().datetime('Date/heure de fin invalide'),
  reason: z.string().min(1, 'Raison requise'),
  isRecurring: z.boolean().optional(),
})

// Invoice schemas
export const createInvoiceSchema = z.object({
  patientId: z.string().min(1, 'Patient requis'),
  items: z.array(z.object({
    serviceId: z.string().min(1, 'Service requis'),
    quantity: z.number().min(1, 'Quantité minimale de 1'),
    unitPrice: z.number().min(0, 'Prix unitaire doit être positif'),
  })).min(1, 'Au moins un article requis'),
  notes: z.string().optional(),
  dueAt: z.string().datetime().optional(),
})

export const updateInvoiceSchema = z.object({
  status: z.enum(['DRAFT', 'ISSUED', 'PAID']).optional(),
  notes: z.string().optional(),
  dueAt: z.string().datetime().optional(),
})

// Notification schemas
export const createNotificationSchema = z.object({
  type: z.enum(['EMAIL', 'SMS']),
  to: z.string().min(1, 'Destinataire requis'),
  template: z.string().min(1, 'Template requis'),
  payload: z.record(z.any()),
  scheduledAt: z.string().datetime().optional(),
})

// Query schemas
export const getAppointmentsQuerySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  practitionerId: z.string().optional(),
  patientId: z.string().optional(),
  status: z.enum(['CONFIRMED', 'PENDING', 'CANCELLED', 'NO_SHOW']).optional(),
})

export const getPatientsQuerySchema = z.object({
  search: z.string().optional(),
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
})

export const getInvoicesQuerySchema = z.object({
  patientId: z.string().optional(),
  status: z.enum(['DRAFT', 'ISSUED', 'PAID']).optional(),
  page: z.string().transform(Number).optional(),
  limit: z.string().transform(Number).optional(),
})

// File upload schemas
export const uploadFileSchema = z.object({
  patientId: z.string().min(1, 'Patient requis'),
  description: z.string().optional(),
})

// Settings schemas
export const updateSettingsSchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
