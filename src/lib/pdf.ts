import PDFDocument from 'pdfkit'
import { InvoiceWithItems, AppointmentWithRelations } from '@/types'
import { formatDate, formatCurrency, formatDateTime } from './utils'

export class PDFService {
  generateInvoicePDF(invoice: InvoiceWithItems): Promise<Buffer> {
    const doc = new PDFDocument({ size: 'A4', margin: 50 })
    const buffers: Buffer[] = []

    doc.on('data', buffers.push.bind(buffers))

    return new Promise((resolve, reject) => {
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers)
        resolve(pdfBuffer)
      })

      doc.on('error', reject)

      // Header
      this.addInvoiceHeader(doc, invoice)
      
      // Patient info
      this.addPatientInfo(doc, invoice.patient)
      
      // Invoice details
      this.addInvoiceDetails(doc, invoice)
      
      // Items table
      this.addInvoiceItemsTable(doc, invoice.items)
      
      // Total
      this.addInvoiceTotal(doc, invoice)
      
      // Footer
      this.addInvoiceFooter(doc)

      doc.end()
    })
  }

  generateAppointmentPDF(appointment: AppointmentWithRelations): Promise<Buffer> {
    const doc = new PDFDocument({ size: 'A4', margin: 50 })
    const buffers: Buffer[] = []

    doc.on('data', buffers.push.bind(buffers))

    return new Promise((resolve, reject) => {
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers)
        resolve(pdfBuffer)
      })

      doc.on('error', reject)

      // Header
      this.addAppointmentHeader(doc)
      
      // Appointment details
      this.addAppointmentDetails(doc, appointment)
      
      // Patient info
      this.addAppointmentPatientInfo(doc, appointment.patient)
      
      // Service info
      this.addAppointmentServiceInfo(doc, appointment.service, appointment.practitioner)
      
      // Footer
      this.addAppointmentFooter(doc, appointment)

      doc.end()
    })
  }

  private addInvoiceHeader(doc: PDFDocument, invoice: InvoiceWithItems) {
    // Logo placeholder (you would add your actual logo here)
    doc.fontSize(24)
       .fillColor('#5F6E8D')
       .text('Cabinet Dentaire', 50, 50)

    doc.fontSize(10)
       .fillColor('#666')
       .text('123 Rue de la Santé', 50, 80)
       .text('75001 Paris', 50, 95)
       .text('Tél: 01 23 45 67 89', 50, 110)
       .text('Email: contact@cabinet-dentaire.fr', 50, 125)

    // Invoice title and number
    doc.fontSize(20)
       .fillColor('#000')
       .text('FACTURE', 400, 50)

    doc.fontSize(12)
       .text(`N° ${invoice.number}`, 400, 75)
       .text(`Date: ${formatDate(invoice.createdAt)}`, 400, 90)

    if (invoice.issuedAt) {
      doc.text(`Émise le: ${formatDate(invoice.issuedAt)}`, 400, 105)
    }

    if (invoice.dueAt) {
      doc.text(`Échéance: ${formatDate(invoice.dueAt)}`, 400, 120)
    }

    doc.strokeColor('#5F6E8D')
       .lineWidth(2)
       .moveTo(50, 140)
       .lineTo(550, 140)
       .stroke()
  }

  private addPatientInfo(doc: PDFDocument, patient: any) {
    doc.fontSize(14)
       .fillColor('#5F6E8D')
       .text('FACTURÉ À:', 50, 160)

    doc.fontSize(12)
       .fillColor('#000')
       .text(`${patient.firstName} ${patient.lastName}`, 50, 180)

    if (patient.email) {
      doc.text(patient.email, 50, 195)
    }

    if (patient.phone) {
      doc.text(patient.phone, 50, 210)
    }

    if (patient.birthDate) {
      doc.text(`Né(e) le: ${formatDate(new Date(patient.birthDate))}`, 50, 225)
    }
  }

  private addInvoiceDetails(doc: PDFDocument, invoice: InvoiceWithItems) {
    const startY = 260

    // Table header
    doc.fontSize(10)
       .fillColor('#fff')
       .rect(50, startY, 500, 25)
       .fill()

    doc.fillColor('#5F6E8D')
       .text('DESCRIPTION', 60, startY + 8)
       .text('QUANTITÉ', 350, startY + 8)
       .text('PRIX UNIT.', 420, startY + 8)
       .text('TOTAL', 480, startY + 8)

    // Table content
    let currentY = startY + 25
    let totalAmount = 0

    invoice.items.forEach((item, index) => {
      const isEven = index % 2 === 0
      const bgColor = isEven ? '#f8f9fa' : '#ffffff'

      doc.fillColor(bgColor)
         .rect(50, currentY, 500, 25)
         .fill()

      doc.fillColor('#000')
         .text(item.service.name, 60, currentY + 8)
         .text(item.quantity.toString(), 350, currentY + 8)
         .text(formatCurrency(item.unitPrice), 420, currentY + 8)
         .text(formatCurrency(item.total), 480, currentY + 8)

      totalAmount += item.total
      currentY += 25
    })

    // Total section
    currentY += 10

    doc.fillColor('#fff')
       .rect(350, currentY, 200, 30)
       .fill()

    doc.fillColor('#5F6E8D')
       .text('TOTAL TTC', 360, currentY + 8)
       .text(formatCurrency(totalAmount), 480, currentY + 8)
  }

  private addInvoiceTotal(doc: PDFDocument, invoice: InvoiceWithItems) {
    const totalY = 450

    doc.fontSize(12)
       .fillColor('#000')
       .text(`Montant total: ${formatCurrency(invoice.total)}`, 50, totalY)

    if (invoice.notes) {
      doc.text('Notes:', 50, totalY + 30)
         .fontSize(10)
         .text(invoice.notes, 50, totalY + 50, { width: 400 })
    }
  }

  private addInvoiceFooter(doc: PDFDocument) {
    const footerY = 700

    doc.fontSize(10)
       .fillColor('#666')
       .text('Merci de votre confiance.', 50, footerY)
       .text('Paiement par chèque, virement ou espèces.', 50, footerY + 15)
       .text('En cas de retard de paiement, des intérêts de retard pourront être appliqués.', 50, footerY + 30)
  }

  private addAppointmentHeader(doc: PDFDocument) {
    doc.fontSize(24)
       .fillColor('#5F6E8D')
       .text('Cabinet Dentaire', 50, 50)

    doc.fontSize(10)
       .fillColor('#666')
       .text('123 Rue de la Santé', 50, 80)
       .text('75001 Paris', 50, 95)
       .text('Tél: 01 23 45 67 89', 50, 110)

    doc.fontSize(20)
       .fillColor('#000')
       .text('ORDRE DE RENDEZ-VOUS', 400, 50)

    doc.strokeColor('#5F6E8D')
       .lineWidth(2)
       .moveTo(50, 130)
       .lineTo(550, 130)
       .stroke()
  }

  private addAppointmentDetails(doc: PDFDocument, appointment: AppointmentWithRelations) {
    doc.fontSize(14)
       .fillColor('#5F6E8D')
       .text('DÉTAILS DU RENDEZ-VOUS', 50, 150)

    doc.fontSize(12)
       .fillColor('#000')
       .text(`Date et heure: ${formatDateTime(appointment.start)}`, 50, 175)
       .text(`Statut: ${this.getStatusText(appointment.status)}`, 50, 190)

    if (appointment.notes) {
      doc.text('Notes:', 50, 205)
         .fontSize(10)
         .text(appointment.notes, 50, 225, { width: 400 })
    }
  }

  private addAppointmentPatientInfo(doc: PDFDocument, patient: any) {
    const startY = 280

    doc.fontSize(14)
       .fillColor('#5F6E8D')
       .text('INFORMATIONS PATIENT', 50, startY)

    doc.fontSize(12)
       .fillColor('#000')
       .text(`Nom: ${patient.firstName} ${patient.lastName}`, 50, startY + 25)

    if (patient.email) {
      doc.text(`Email: ${patient.email}`, 50, startY + 40)
    }

    if (patient.phone) {
      doc.text(`Téléphone: ${patient.phone}`, 50, startY + 55)
    }

    if (patient.birthDate) {
      doc.text(`Date de naissance: ${formatDate(new Date(patient.birthDate))}`, 50, startY + 70)
    }

    if (patient.allergies) {
      doc.text(`Allergies: ${patient.allergies}`, 50, startY + 85, { width: 400 })
    }
  }

  private addAppointmentServiceInfo(doc: PDFDocument, service: any, practitioner: any) {
    const startY = 420

    doc.fontSize(14)
       .fillColor('#5F6E8D')
       .text('INFORMATIONS SERVICE', 50, startY)

    doc.fontSize(12)
       .fillColor('#000')
       .text(`Praticien: Dr. ${practitioner.user.name}`, 50, startY + 25)
       .text(`Service: ${service.name}`, 50, startY + 40)
       .text(`Durée: ${service.durationMinutes} minutes`, 50, startY + 55)
       .text(`Tarif: ${formatCurrency(service.price)}`, 50, startY + 70)

    if (service.description) {
      doc.text(`Description: ${service.description}`, 50, startY + 85, { width: 400 })
    }
  }

  private addAppointmentFooter(doc: PDFDocument, appointment: AppointmentWithRelations) {
    const footerY = 650

    doc.fontSize(10)
       .fillColor('#666')
       .text('Merci de bien vouloir arriver 10 minutes avant votre rendez-vous.', 50, footerY)
       .text('En cas d\'empêchement, merci de nous prévenir au moins 24h à l\'avance.', 50, footerY + 15)
       .text('Numéro de rendez-vous:', 50, footerY + 35)
       .fontSize(12)
       .fillColor('#000')
       .text(appointment.id, 200, footerY + 35)
  }

  private getStatusText(status: string): string {
    switch (status) {
      case 'CONFIRMED':
        return 'Confirmé'
      case 'PENDING':
        return 'En attente'
      case 'CANCELLED':
        return 'Annulé'
      case 'NO_SHOW':
        return 'Patient absent'
      default:
        return status
    }
  }
}

export const pdfService = new PDFService()
