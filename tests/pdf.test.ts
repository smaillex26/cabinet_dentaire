import { describe, it, expect } from 'vitest'
import { pdfService } from '@/lib/pdf'
import { InvoiceWithItems, AppointmentWithRelations } from '@/types'

describe('PDF Generation', () => {
  it('should generate invoice PDF', async () => {
    const mockInvoice: InvoiceWithItems = {
      id: 'test-invoice-id',
      patientId: 'test-patient-id',
      number: 'FAC-20240101-001',
      status: 'ISSUED',
      issuedAt: new Date('2024-01-01'),
      dueAt: new Date('2024-01-31'),
      total: 150,
      notes: 'Test invoice notes',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      patient: {
        id: 'test-patient-id',
        userId: null,
        firstName: 'John',
        lastName: 'Doe',
        birthDate: new Date('1990-01-01'),
        phone: '0123456789',
        email: 'john@test.com',
        allergies: 'Penicillin',
        notes: 'Test patient',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        user: null,
      },
      items: [
        {
          id: 'item-1',
          invoiceId: 'test-invoice-id',
          serviceId: 'service-1',
          quantity: 2,
          unitPrice: 50,
          total: 100,
          service: {
            id: 'service-1',
            code: 'CONS',
            name: 'Consultation',
            durationMinutes: 30,
            price: 50,
            description: 'General consultation',
            isActive: true,
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-01'),
          },
        },
        {
          id: 'item-2',
          invoiceId: 'test-invoice-id',
          serviceId: 'service-2',
          quantity: 1,
          unitPrice: 50,
          total: 50,
          service: {
            id: 'service-2',
            code: 'CLEAN',
            name: 'Nettoyage',
            durationMinutes: 30,
            price: 50,
            description: 'Teeth cleaning',
            isActive: true,
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-01'),
          },
        },
      ],
    }

    const pdfBuffer = await pdfService.generateInvoicePDF(mockInvoice)

    expect(pdfBuffer).toBeInstanceOf(Buffer)
    expect(pdfBuffer.length).toBeGreaterThan(0)
    
    // Check PDF header
    const pdfString = pdfBuffer.toString()
    expect(pdfString).toContain('PDF')
  })

  it('should generate appointment PDF', async () => {
    const mockAppointment: AppointmentWithRelations = {
      id: 'test-appointment-id',
      practitionerId: 'test-practitioner-id',
      patientId: 'test-patient-id',
      roomId: 'test-room-id',
      serviceId: 'test-service-id',
      start: new Date('2024-01-15T10:00:00Z'),
      end: new Date('2024-01-15T10:30:00Z'),
      status: 'CONFIRMED',
      notes: 'Test appointment notes',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      practitioner: {
        id: 'test-practitioner-id',
        userId: 'test-user-id',
        speciality: 'General Dentistry',
        color: '#5F6E8D',
        user: {
          id: 'test-user-id',
          email: 'practitioner@test.com',
          passwordHash: 'hashed-password',
          name: 'Dr. Smith',
          phone: '0123456789',
          role: 'PRACTITIONER',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
        },
      },
      patient: {
        id: 'test-patient-id',
        userId: null,
        firstName: 'John',
        lastName: 'Doe',
        birthDate: new Date('1990-01-01'),
        phone: '0123456789',
        email: 'john@test.com',
        allergies: 'Penicillin',
        notes: 'Test patient',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        user: null,
      },
      service: {
        id: 'test-service-id',
        code: 'CONS',
        name: 'Consultation',
        durationMinutes: 30,
        price: 50,
        description: 'General consultation',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
      room: {
        id: 'test-room-id',
        name: 'Salle 1',
        practitionerId: null,
      },
    }

    const pdfBuffer = await pdfService.generateAppointmentPDF(mockAppointment)

    expect(pdfBuffer).toBeInstanceOf(Buffer)
    expect(pdfBuffer.length).toBeGreaterThan(0)
    
    // Check PDF header
    const pdfString = pdfBuffer.toString()
    expect(pdfString).toContain('PDF')
  })

  it('should handle empty notes in PDF generation', async () => {
    const mockInvoice: InvoiceWithItems = {
      id: 'test-invoice-id',
      patientId: 'test-patient-id',
      number: 'FAC-20240101-001',
      status: 'ISSUED',
      issuedAt: new Date('2024-01-01'),
      dueAt: new Date('2024-01-31'),
      total: 100,
      notes: null,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
      patient: {
        id: 'test-patient-id',
        userId: null,
        firstName: 'John',
        lastName: 'Doe',
        birthDate: null,
        phone: null,
        email: null,
        allergies: null,
        notes: null,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        user: null,
      },
      items: [
        {
          id: 'item-1',
          invoiceId: 'test-invoice-id',
          serviceId: 'service-1',
          quantity: 1,
          unitPrice: 100,
          total: 100,
          service: {
            id: 'service-1',
            code: 'CONS',
            name: 'Consultation',
            durationMinutes: 30,
            price: 100,
            description: null,
            isActive: true,
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date('2024-01-01'),
          },
        },
      ],
    }

    const pdfBuffer = await pdfService.generateInvoicePDF(mockInvoice)

    expect(pdfBuffer).toBeInstanceOf(Buffer)
    expect(pdfBuffer.length).toBeGreaterThan(0)
  })
})
