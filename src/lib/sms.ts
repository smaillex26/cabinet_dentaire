interface SMSProvider {
  sendSMS(to: string, message: string): Promise<{ success: boolean; error?: any }>
}

class MockSMSProvider implements SMSProvider {
  async sendSMS(to: string, message: string) {
    // Mock implementation - in production, this would integrate with a real SMS provider
    console.log(`[SMS Mock] Sending SMS to ${to}: ${message}`)
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // Simulate occasional failures for testing
    if (Math.random() < 0.05) { // 5% failure rate
      return { success: false, error: 'Mock SMS service unavailable' }
    }
    
    return { success: true }
  }
}

class TwilioSMSProvider implements SMSProvider {
  private accountSid: string
  private authToken: string
  private phoneNumber: string

  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID || ''
    this.authToken = process.env.TWILIO_AUTH_TOKEN || ''
    this.phoneNumber = process.env.TWILIO_PHONE_NUMBER || ''
    
    if (!this.accountSid || !this.authToken || !this.phoneNumber) {
      throw new Error('Twilio credentials not configured')
    }
  }

  async sendSMS(to: string, message: string) {
    try {
      // In a real implementation, you would use the Twilio SDK here
      // const client = require('twilio')(this.accountSid, this.authToken)
      // const result = await client.messages.create({
      //   body: message,
      //   from: this.phoneNumber,
      //   to: to
      // })
      
      console.log(`[Twilio SMS] Sending SMS to ${to}: ${message}`)
      
      // Mock implementation for now
      await new Promise(resolve => setTimeout(resolve, 200))
      
      return { success: true }
    } catch (error) {
      console.error('Twilio SMS error:', error)
      return { success: false, error }
    }
  }
}

export class SMSService {
  private provider: SMSProvider

  constructor() {
    const providerType = process.env.SMS_PROVIDER || 'mock'
    
    switch (providerType) {
      case 'twilio':
        try {
          this.provider = new TwilioSMSProvider()
        } catch (error) {
          console.warn('Twilio not configured, falling back to mock:', error)
          this.provider = new MockSMSProvider()
        }
        break
      case 'mock':
      default:
        this.provider = new MockSMSProvider()
        break
    }
  }

  async sendSMS(to: string, message: string) {
    try {
      return await this.provider.sendSMS(to, message)
    } catch (error) {
      console.error('SMS sending failed:', error)
      return { success: false, error }
    }
  }

  async sendAppointmentReminder({
    patientPhone,
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
  }: {
    patientPhone: string
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
  }) {
    const formattedDate = appointmentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    })

    const message = `Bonjour ${patientName}, rappel de votre RDV avec ${practitionerName} le ${formattedDate} pour ${serviceName}. Cabinet Dentaire - 01 23 45 67 89`

    return this.sendSMS(patientPhone, message)
  }

  async sendAppointmentCancellation({
    patientPhone,
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
    reason,
  }: {
    patientPhone: string
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
    reason?: string
  }) {
    const formattedDate = appointmentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    })

    const reasonText = reason ? ` (${reason})` : ''
    const message = `Bonjour ${patientName}, votre RDV avec ${practitionerName} le ${formattedDate} pour ${serviceName} a été annulé${reasonText}. Pour reprendre RDV: 01 23 45 67 89`

    return this.sendSMS(patientPhone, message)
  }

  async sendPasswordReset({
    userPhone,
    userName,
    resetToken,
  }: {
    userPhone: string
    userName: string
    resetToken: string
  }) {
    const resetUrl = `${process.env.BASE_URL}/auth/reset-password?token=${resetToken}`
    const message = `Bonjour ${userName}, pour réinitialiser votre mot de passe, cliquez sur: ${resetUrl} (valide 1h)`

    return this.sendSMS(userPhone, message)
  }

  async sendAppointmentConfirmation({
    patientPhone,
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
  }: {
    patientPhone: string
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
  }) {
    const formattedDate = appointmentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    })

    const message = `Bonjour ${patientName}, confirmation de votre RDV avec ${practitionerName} le ${formattedDate} pour ${serviceName}. Merci d'arriver 10min avant. Cabinet Dentaire`

    return this.sendSMS(patientPhone, message)
  }

  async sendAppointmentReminder2Hours({
    patientPhone,
    patientName,
    practitionerName,
    appointmentDate,
    serviceName,
  }: {
    patientPhone: string
    patientName: string
    practitionerName: string
    appointmentDate: Date
    serviceName: string
  }) {
    const formattedTime = appointmentDate.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    })

    const message = `Rappel: RDV avec ${practitionerName} à ${formattedTime} pour ${serviceName}. Merci d'arriver 10min avant. Cabinet Dentaire`

    return this.sendSMS(patientPhone, message)
  }
}

export const smsService = new SMSService()
