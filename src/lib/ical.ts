import ical from 'ical-generator'
import { AppointmentWithRelations, PractitionerWithUser } from '@/types'

export class ICalService {
  generatePractitionerCalendar(
    practitioner: PractitionerWithUser,
    appointments: AppointmentWithRelations[]
  ): string {
    const calendar = ical({
      name: `Planning - Dr. ${practitioner.user.name}`,
      description: `Planning du Dr. ${practitioner.user.name} - Cabinet Dentaire`,
      timezone: 'Europe/Paris',
      prodId: {
        company: 'Cabinet Dentaire',
        product: 'Cabinet Management System',
        language: 'FR'
      },
      url: `${process.env.BASE_URL}/api/practitioners/${practitioner.id}/ics`,
      ttl: 60 * 60 * 24, // 24 hours
    })

    appointments.forEach(appointment => {
      calendar.createEvent({
        uid: appointment.id,
        start: appointment.start,
        end: appointment.end,
        summary: `${appointment.patient.firstName} ${appointment.patient.lastName}`,
        description: `Service: ${appointment.service.name}\nNotes: ${appointment.notes || 'Aucune'}`,
        location: appointment.room.name,
        status: this.mapStatusToICal(appointment.status),
        organizer: {
          name: 'Cabinet Dentaire',
          email: 'contact@cabinet-dentaire.fr'
        },
        attendee: {
          name: `${appointment.patient.firstName} ${appointment.patient.lastName}`,
          email: appointment.patient.email || undefined
        },
        categories: [
          { name: 'Dentaire' },
          { name: appointment.service.name }
        ],
        url: `${process.env.BASE_URL}/dashboard/appointments/${appointment.id}`,
        lastModified: appointment.updatedAt,
        created: appointment.createdAt,
      })
    })

    return calendar.toString()
  }

  generatePatientCalendar(
    patient: any,
    appointments: AppointmentWithRelations[]
  ): string {
    const calendar = ical({
      name: `Mes rendez-vous - ${patient.firstName} ${patient.lastName}`,
      description: `Mes rendez-vous dentaires - Cabinet Dentaire`,
      timezone: 'Europe/Paris',
      prodId: {
        company: 'Cabinet Dentaire',
        product: 'Patient Portal',
        language: 'FR'
      },
      url: `${process.env.BASE_URL}/api/patient/calendar`,
      ttl: 60 * 60 * 24, // 24 hours
    })

    appointments.forEach(appointment => {
      calendar.createEvent({
        uid: appointment.id,
        start: appointment.start,
        end: appointment.end,
        summary: `RDV avec Dr. ${appointment.practitioner.user.name}`,
        description: `Service: ${appointment.service.name}\nPraticien: Dr. ${appointment.practitioner.user.name}\nSalle: ${appointment.room.name}`,
        location: `Cabinet Dentaire - ${appointment.room.name}`,
        status: this.mapStatusToICal(appointment.status),
        organizer: {
          name: 'Cabinet Dentaire',
          email: 'contact@cabinet-dentaire.fr'
        },
        categories: [
          { name: 'Dentaire' },
          { name: appointment.service.name }
        ],
        url: `${process.env.BASE_URL}/patient/portal/appointments/${appointment.id}`,
        lastModified: appointment.updatedAt,
        created: appointment.createdAt,
      })
    })

    return calendar.toString()
  }

  parseImportedCalendar(icsContent: string): Array<{
    start: Date
    end: Date
    title: string
    description?: string
    location?: string
  }> {
    const events: Array<{
      start: Date
      end: Date
      title: string
      description?: string
      location?: string
    }> = []

    try {
      // Simple ICS parser - in production, use a proper library like 'ical'
      const lines = icsContent.split('\n')
      let currentEvent: any = null
      let inEvent = false

      for (const line of lines) {
        const trimmedLine = line.trim()

        if (trimmedLine === 'BEGIN:VEVENT') {
          inEvent = true
          currentEvent = {}
        } else if (trimmedLine === 'END:VEVENT') {
          if (currentEvent && currentEvent.start && currentEvent.end && currentEvent.title) {
            events.push({
              start: new Date(currentEvent.start),
              end: new Date(currentEvent.end),
              title: currentEvent.title,
              description: currentEvent.description,
              location: currentEvent.location,
            })
          }
          inEvent = false
          currentEvent = null
        } else if (inEvent && currentEvent) {
          const [key, ...valueParts] = trimmedLine.split(':')
          const value = valueParts.join(':')

          switch (key) {
            case 'DTSTART':
            case 'DTSTART;VALUE=DATE-TIME':
              currentEvent.start = this.parseICalDate(value)
              break
            case 'DTEND':
            case 'DTEND;VALUE=DATE-TIME':
              currentEvent.end = this.parseICalDate(value)
              break
            case 'SUMMARY':
              currentEvent.title = value
              break
            case 'DESCRIPTION':
              currentEvent.description = value.replace(/\\n/g, '\n')
              break
            case 'LOCATION':
              currentEvent.location = value
              break
          }
        }
      }
    } catch (error) {
      console.error('Error parsing ICS content:', error)
    }

    return events
  }

  private mapStatusToICal(status: string): 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED' {
    switch (status) {
      case 'CONFIRMED':
        return 'CONFIRMED'
      case 'PENDING':
        return 'TENTATIVE'
      case 'CANCELLED':
      case 'NO_SHOW':
        return 'CANCELLED'
      default:
        return 'TENTATIVE'
    }
  }

  private parseICalDate(dateString: string): Date {
    // Handle different ICS date formats
    if (dateString.includes('T')) {
      // Date-time format: 20231201T140000Z or 20231201T140000
      const cleanDate = dateString.replace(/[ZT]/g, '')
      const year = cleanDate.substring(0, 4)
      const month = cleanDate.substring(4, 6)
      const day = cleanDate.substring(6, 8)
      const hour = cleanDate.substring(9, 11)
      const minute = cleanDate.substring(11, 13)
      const second = cleanDate.substring(13, 15)
      
      return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`)
    } else {
      // Date-only format: 20231201
      const year = dateString.substring(0, 4)
      const month = dateString.substring(4, 6)
      const day = dateString.substring(6, 8)
      
      return new Date(`${year}-${month}-${day}`)
    }
  }

  generateAvailabilityCalendar(
    practitioner: PractitionerWithUser,
    availability: Array<{
      weekday: number
      startTime: string
      endTime: string
    }>
  ): string {
    const calendar = ical({
      name: `Disponibilités - Dr. ${practitioner.user.name}`,
      description: `Disponibilités hebdomadaires du Dr. ${practitioner.user.name}`,
      timezone: 'Europe/Paris',
      prodId: {
        company: 'Cabinet Dentaire',
        product: 'Availability Calendar',
        language: 'FR'
      },
      ttl: 60 * 60 * 24 * 7, // 1 week
    })

    // Generate recurring availability events for the next 3 months
    const startDate = new Date()
    const endDate = new Date()
    endDate.setMonth(endDate.getMonth() + 3)

    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const weekday = date.getDay() // 0 = Sunday, 1 = Monday, etc.
      
      const dayAvailability = availability.find(av => av.weekday === weekday)
      
      if (dayAvailability) {
        const startDateTime = new Date(date)
        const [startHour, startMinute] = dayAvailability.startTime.split(':')
        startDateTime.setHours(parseInt(startHour), parseInt(startMinute), 0, 0)

        const endDateTime = new Date(date)
        const [endHour, endMinute] = dayAvailability.endTime.split(':')
        endDateTime.setHours(parseInt(endHour), parseInt(endMinute), 0, 0)

        calendar.createEvent({
          uid: `availability-${practitioner.id}-${date.toISOString().split('T')[0]}`,
          start: startDateTime,
          end: endDateTime,
          summary: `Disponible - Dr. ${practitioner.user.name}`,
          description: `Période de disponibilité pour consultations`,
          status: 'CONFIRMED',
          transparency: 'TRANSPARENT',
          categories: [{ name: 'Disponibilité' }],
        })
      }
    }

    return calendar.toString()
  }
}

export const icalService = new ICalService()
