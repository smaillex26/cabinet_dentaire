import { User, Practitioner, Patient, Appointment, Service, Room, Invoice, UserRole, AppointmentStatus, InvoiceStatus } from '@prisma/client'

export type { User, Practitioner, Patient, Appointment, Service, Room, Invoice, UserRole, AppointmentStatus, InvoiceStatus }

export interface UserWithRelations extends User {
  practitioner?: Practitioner | null
  patient?: Patient | null
}

export interface PractitionerWithUser extends Practitioner {
  user: User
}

export interface PatientWithUser extends Patient {
  user?: User | null
}

export interface AppointmentWithRelations extends Appointment {
  practitioner: PractitionerWithUser
  patient: PatientWithUser
  service: Service
  room: Room
}

export interface InvoiceWithItems extends Invoice {
  items: Array<{
    id: string
    quantity: number
    unitPrice: number
    total: number
    service: Service
  }>
}

export interface DashboardStats {
  todayAppointments: number
  pendingAppointments: number
  totalPatients: number
  monthlyRevenue: number
  occupancyRate: number
}

export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  backgroundColor: string
  borderColor: string
  extendedProps: {
    appointment: AppointmentWithRelations
  }
}

export interface AvailabilitySlot {
  weekday: number
  startTime: string
  endTime: string
}

export interface CreateAppointmentData {
  practitionerId: string
  patientId: string
  roomId: string
  serviceId: string
  start: Date
  notes?: string
}

export interface UpdateAppointmentData {
  roomId?: string
  serviceId?: string
  start?: Date
  status?: AppointmentStatus
  notes?: string
}

export interface CreatePatientData {
  firstName: string
  lastName: string
  email?: string
  phone?: string
  birthDate?: Date
  allergies?: string
  notes?: string
  createAccount?: boolean
}

export interface CreateInvoiceData {
  patientId: string
  items: Array<{
    serviceId: string
    quantity: number
    unitPrice: number
  }>
  notes?: string
  dueAt?: Date
}

export interface NotificationTemplate {
  id: string
  name: string
  subject: string
  body: string
  type: 'email' | 'sms'
}

export interface SMTPConfig {
  host: string
  port: number
  secure: boolean
  auth?: {
    user: string
    pass: string
  }
}

export interface FileUpload {
  filename: string
  originalName: string
  mimeType: string
  size: number
  path: string
}
