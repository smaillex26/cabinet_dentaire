import nodemailer from 'nodemailer'
import { SMTPConfig } from '@/types'

export class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '1025'),
      secure: process.env.SMTP_PORT === '465',
      auth: process.env.SMTP_USER && process.env.SMTP_PASSWORD ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      } : undefined,
    })
  }

  async sendEmail({
    to,
    subject,
    html,
    text,
  }: {
    to: string
    subject: string
    html: string
    text?: string
  }) {
    try {
      const result = await this.transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@cabinet-dentaire.com',
        to,
        subject,
        html,
        text,
      })

      console.log('Email sent:', result.messageId)
      return { success: true, messageId: result.messageId }
    } catch (error) {
      console.error('Email sending failed:', error)
      return { success: false, error }
    }
  }

  async sendAppointmentConfirmation({
    patientEmail,
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
    appointmentId,
  }: {
    patientEmail: string
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
    appointmentId: string
  }) {
    const subject = 'Confirmation de votre rendez-vous'
    const html = this.getAppointmentConfirmationTemplate({
      patientName,
      practitionerName,
      appointmentDate,
      serviceName,
      appointmentId,
    })

    return this.sendEmail({
      to: patientEmail,
      subject,
      html,
    })
  }

  async sendAppointmentReminder({
    patientEmail,
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
    appointmentId,
  }: {
    patientEmail: string
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
    appointmentId: string
  }) {
    const subject = 'Rappel de votre rendez-vous'
    const html = this.getAppointmentReminderTemplate({
      patientName,
      practitionerName,
      appointmentDate,
      serviceName,
      appointmentId,
    })

    return this.sendEmail({
      to: patientEmail,
      subject,
      html,
    })
  }

  async sendAppointmentCancellation({
    patientEmail,
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
    reason,
  }: {
    patientEmail: string
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
    reason?: string
  }) {
    const subject = 'Annulation de votre rendez-vous'
    const html = this.getAppointmentCancellationTemplate({
      patientName,
      practitionerName,
      appointmentDate,
      serviceName,
      reason,
    })

    return this.sendEmail({
      to: patientEmail,
      subject,
      html,
    })
  }

  async sendPasswordReset({
    userEmail,
    userName,
    resetToken,
  }: {
    userEmail: string
    userName: string
    resetToken: string
  }) {
    const resetUrl = `${process.env.BASE_URL}/auth/reset-password?token=${resetToken}`
    const subject = 'Réinitialisation de votre mot de passe'
    const html = this.getPasswordResetTemplate({
      userName,
      resetUrl,
    })

    return this.sendEmail({
      to: userEmail,
      subject,
      html,
    })
  }

  private getAppointmentConfirmationTemplate({
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
    appointmentId,
  }: {
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
    appointmentId: string
  }) {
    const formattedDate = appointmentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    const cancelUrl = `${process.env.BASE_URL}/patient/portal/appointments/${appointmentId}/cancel`

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Confirmation de rendez-vous</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #5F6E8D; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 24px;">Cabinet Dentaire</h1>
          </div>
          
          <div style="background: white; padding: 30px; border: 1px solid #e6e6e6; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #5F6E8D; margin-top: 0;">Confirmation de votre rendez-vous</h2>
            
            <p>Bonjour ${patientName},</p>
            
            <p>Nous confirmons votre rendez-vous :</p>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Praticien :</strong> ${practitionerName}</p>
              <p style="margin: 5px 0;"><strong>Service :</strong> ${serviceName}</p>
              <p style="margin: 5px 0;"><strong>Date et heure :</strong> ${formattedDate}</p>
            </div>
            
            <p>Merci de bien vouloir arriver 10 minutes avant votre rendez-vous.</p>
            
            <p>Si vous devez annuler ou reporter ce rendez-vous, veuillez nous contacter au moins 24h à l'avance.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${cancelUrl}" style="background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Annuler ce rendez-vous
              </a>
            </div>
            
            <p>En cas de question, n'hésitez pas à nous contacter.</p>
            
            <p>Cordialement,<br>
            L'équipe du Cabinet Dentaire</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>Cabinet Dentaire<br>
            123 Rue de la Santé, 75001 Paris<br>
            Tél: 01 23 45 67 89 | Email: contact@cabinet-dentaire.fr</p>
          </div>
        </body>
      </html>
    `
  }

  private getAppointmentReminderTemplate({
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
    appointmentId,
  }: {
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
    appointmentId: string
  }) {
    const formattedDate = appointmentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    const cancelUrl = `${process.env.BASE_URL}/patient/portal/appointments/${appointmentId}/cancel`

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Rappel de rendez-vous</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #5F6E8D; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 24px;">Cabinet Dentaire</h1>
          </div>
          
          <div style="background: white; padding: 30px; border: 1px solid #e6e6e6; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #5F6E8D; margin-top: 0;">Rappel de votre rendez-vous</h2>
            
            <p>Bonjour ${patientName},</p>
            
            <p>Nous vous rappelons votre rendez-vous de demain :</p>
            
            <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
              <p style="margin: 5px 0;"><strong>Praticien :</strong> ${practitionerName}</p>
              <p style="margin: 5px 0;"><strong>Service :</strong> ${serviceName}</p>
              <p style="margin: 5px 0;"><strong>Date et heure :</strong> ${formattedDate}</p>
            </div>
            
            <p>Merci de bien vouloir arriver 10 minutes avant votre rendez-vous.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${cancelUrl}" style="background: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Annuler ce rendez-vous
              </a>
            </div>
            
            <p>Nous nous réjouissons de vous voir demain.</p>
            
            <p>Cordialement,<br>
            L'équipe du Cabinet Dentaire</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>Cabinet Dentaire<br>
            123 Rue de la Santé, 75001 Paris<br>
            Tél: 01 23 45 67 89 | Email: contact@cabinet-dentaire.fr</p>
          </div>
        </body>
      </html>
    `
  }

  private getAppointmentCancellationTemplate({
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
    reason,
  }: {
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
    reason?: string
  }) {
    const formattedDate = appointmentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Annulation de rendez-vous</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #dc3545; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 24px;">Cabinet Dentaire</h1>
          </div>
          
          <div style="background: white; padding: 30px; border: 1px solid #e6e6e6; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #dc3545; margin-top: 0;">Annulation de votre rendez-vous</h2>
            
            <p>Bonjour ${patientName},</p>
            
            <p>Nous vous informons que votre rendez-vous a été annulé :</p>
            
            <div style="background: #f8d7da; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc3545;">
              <p style="margin: 5px 0;"><strong>Praticien :</strong> ${practitionerName}</p>
              <p style="margin: 5px 0;"><strong>Service :</strong> ${serviceName}</p>
              <p style="margin: 5px 0;"><strong>Date et heure :</strong> ${formattedDate}</p>
              ${reason ? `<p style="margin: 5px 0;"><strong>Raison :</strong> ${reason}</p>` : ''}
            </div>
            
            <p>Nous nous excusons pour ce désagrément.</p>
            
            <p>Pour reprendre un nouveau rendez-vous, vous pouvez :</p>
            <ul>
              <li>Utiliser notre portail patient en ligne</li>
              <li>Nous appeler au 01 23 45 67 89</li>
              <li>Nous envoyer un email à contact@cabinet-dentaire.fr</li>
            </ul>
            
            <p>Cordialement,<br>
            L'équipe du Cabinet Dentaire</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>Cabinet Dentaire<br>
            123 Rue de la Santé, 75001 Paris<br>
            Tél: 01 23 45 67 89 | Email: contact@cabinet-dentaire.fr</p>
          </div>
        </body>
      </html>
    `
  }

  private getPasswordResetTemplate({
    userName,
    resetUrl,
  }: {
    userName: string
    resetUrl: string
  }) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Réinitialisation de mot de passe</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #5F6E8D; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0; font-size: 24px;">Cabinet Dentaire</h1>
          </div>
          
          <div style="background: white; padding: 30px; border: 1px solid #e6e6e6; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #5F6E8D; margin-top: 0;">Réinitialisation de votre mot de passe</h2>
            
            <p>Bonjour ${userName},</p>
            
            <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
            
            <p>Cliquez sur le lien ci-dessous pour créer un nouveau mot de passe :</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: #5F6E8D; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Réinitialiser mon mot de passe
              </a>
            </div>
            
            <p><strong>Ce lien expire dans 1 heure.</strong></p>
            
            <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
            
            <p>Cordialement,<br>
            L'équipe du Cabinet Dentaire</p>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #666; font-size: 12px;">
            <p>Cabinet Dentaire<br>
            123 Rue de la Santé, 75001 Paris<br>
            Tél: 01 23 45 67 89 | Email: contact@cabinet-dentaire.fr</p>
          </div>
        </body>
      </html>
    `
  }
}

export const emailService = new EmailService()
