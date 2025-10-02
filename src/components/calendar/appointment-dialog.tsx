'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Calendar, Clock, User, MapPin, Stethoscope, FileText } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AppointmentWithRelations, Patient, Practitioner, Service, Room } from '@/types'
import { formatDateTime, formatTime } from '@/lib/utils'

const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient requis'),
  practitionerId: z.string().min(1, 'Praticien requis'),
  roomId: z.string().min(1, 'Salle requise'),
  serviceId: z.string().min(1, 'Service requis'),
  start: z.string().min(1, 'Date/heure de début requise'),
  notes: z.string().optional(),
})

type AppointmentFormData = z.infer<typeof appointmentSchema>

interface AppointmentDialogProps {
  isOpen: boolean
  onClose: () => void
  appointment?: AppointmentWithRelations | null
  selectedDate?: Date
  patients: Patient[]
  practitioners: Practitioner[]
  services: Service[]
  rooms: Room[]
  onSubmit: (data: AppointmentFormData) => Promise<void>
  onUpdate?: (id: string, data: Partial<AppointmentFormData>) => Promise<void>
  onCancel?: (id: string, reason?: string) => Promise<void>
  isSubmitting?: boolean
}

export function AppointmentDialog({
  isOpen,
  onClose,
  appointment,
  selectedDate,
  patients,
  practitioners,
  services,
  rooms,
  onSubmit,
  onUpdate,
  onCancel,
  isSubmitting = false,
}: AppointmentDialogProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      patientId: '',
      practitionerId: '',
      roomId: '',
      serviceId: '',
      start: '',
      notes: '',
    },
  })

  const selectedServiceId = watch('serviceId')
  const selectedStart = watch('start')

  // Update form when appointment changes
  useEffect(() => {
    if (appointment) {
      reset({
        patientId: appointment.patientId,
        practitionerId: appointment.practitionerId,
        roomId: appointment.roomId,
        serviceId: appointment.serviceId,
        start: new Date(appointment.start).toISOString().slice(0, 16),
        notes: appointment.notes || '',
      })
      setIsEditing(false)
    } else if (selectedDate) {
      reset({
        patientId: '',
        practitionerId: '',
        roomId: '',
        serviceId: '',
        start: selectedDate.toISOString().slice(0, 16),
        notes: '',
      })
      setIsEditing(true)
    }
  }, [appointment, selectedDate, reset])

  // Update end time when service or start time changes
  useEffect(() => {
    if (selectedServiceId && selectedStart) {
      const service = services.find(s => s.id === selectedServiceId)
      if (service) {
        const startDate = new Date(selectedStart)
        const endDate = new Date(startDate.getTime() + service.durationMinutes * 60000)
        // You could set an end time field here if needed
      }
    }
  }, [selectedServiceId, selectedStart, services])

  const handleFormSubmit = async (data: AppointmentFormData) => {
    try {
      if (appointment && onUpdate) {
        await onUpdate(appointment.id, data)
      } else {
        await onSubmit(data)
      }
      onClose()
      reset()
    } catch (error) {
      console.error('Error submitting appointment:', error)
    }
  }

  const handleCancel = async () => {
    if (appointment && onCancel) {
      try {
        await onCancel(appointment.id, cancelReason)
        onClose()
        reset()
        setCancelReason('')
      } catch (error) {
        console.error('Error cancelling appointment:', error)
      }
    }
  }

  const selectedPatient = patients.find(p => p.id === watch('patientId'))
  const selectedPractitioner = practitioners.find(p => p.id === watch('practitionerId'))
  const selectedService = services.find(s => s.id === selectedServiceId)
  const selectedRoom = rooms.find(r => r.id === watch('roomId'))

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {appointment ? 'Détails du rendez-vous' : 'Nouveau rendez-vous'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Patient Selection */}
          <div className="space-y-2">
            <Label htmlFor="patientId">Patient *</Label>
            <select
              id="patientId"
              {...register('patientId')}
              disabled={!isEditing && appointment}
              className="w-full p-2 border border-input rounded-md bg-background"
            >
              <option value="">Sélectionner un patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.firstName} {patient.lastName}
                </option>
              ))}
            </select>
            {errors.patientId && (
              <p className="text-sm text-red-600">{errors.patientId.message}</p>
            )}
          </div>

          {/* Practitioner Selection */}
          <div className="space-y-2">
            <Label htmlFor="practitionerId">Praticien *</Label>
            <select
              id="practitionerId"
              {...register('practitionerId')}
              disabled={!isEditing && appointment}
              className="w-full p-2 border border-input rounded-md bg-background"
            >
              <option value="">Sélectionner un praticien</option>
              {practitioners.map((practitioner) => (
                <option key={practitioner.id} value={practitioner.id}>
                  {practitioner.user.name}
                </option>
              ))}
            </select>
            {errors.practitionerId && (
              <p className="text-sm text-red-600">{errors.practitionerId.message}</p>
            )}
          </div>

          {/* Service and Room */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="serviceId">Service *</Label>
              <select
                id="serviceId"
                {...register('serviceId')}
                disabled={!isEditing && appointment}
                className="w-full p-2 border border-input rounded-md bg-background"
              >
                <option value="">Sélectionner un service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} ({service.durationMinutes}min - {service.price}€)
                  </option>
                ))}
              </select>
              {errors.serviceId && (
                <p className="text-sm text-red-600">{errors.serviceId.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="roomId">Salle *</Label>
              <select
                id="roomId"
                {...register('roomId')}
                disabled={!isEditing && appointment}
                className="w-full p-2 border border-input rounded-md bg-background"
              >
                <option value="">Sélectionner une salle</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
              {errors.roomId && (
                <p className="text-sm text-red-600">{errors.roomId.message}</p>
              )}
            </div>
          </div>

          {/* Date and Time */}
          <div className="space-y-2">
            <Label htmlFor="start">Date et heure *</Label>
            <Input
              id="start"
              type="datetime-local"
              {...register('start')}
              disabled={!isEditing && appointment}
            />
            {errors.start && (
              <p className="text-sm text-red-600">{errors.start.message}</p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <textarea
              id="notes"
              {...register('notes')}
              disabled={!isEditing && appointment}
              rows={3}
              className="w-full p-2 border border-input rounded-md bg-background resize-none"
              placeholder="Notes additionnelles..."
            />
          </div>

          {/* Appointment Summary */}
          {selectedPatient && selectedPractitioner && selectedService && selectedRoom && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Résumé du rendez-vous</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-neutral-500" />
                  <span>{selectedPatient.firstName} {selectedPatient.lastName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Stethoscope className="h-4 w-4 text-neutral-500" />
                  <span>{selectedPractitioner.user.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-neutral-500" />
                  <span>{selectedRoom.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-neutral-500" />
                  <span>{selectedService.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-neutral-500" />
                  <span>
                    {selectedStart && formatDateTime(new Date(selectedStart))}
                    {' - '}
                    {selectedStart && selectedService && formatTime(
                      new Date(new Date(selectedStart).getTime() + selectedService.durationMinutes * 60000)
                    )}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          <DialogFooter className="flex justify-between">
            <div className="flex space-x-2">
              {appointment && appointment.status !== 'CANCELLED' && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    const reason = prompt('Raison de l\'annulation (optionnel):')
                    if (reason !== null) {
                      setCancelReason(reason)
                      handleCancel()
                    }
                  }}
                  disabled={isSubmitting}
                >
                  Annuler le RDV
                </Button>
              )}
            </div>
            
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                {appointment ? 'Fermer' : 'Annuler'}
              </Button>
              
              {(isEditing || !appointment) && (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Enregistrement...' : (appointment ? 'Modifier' : 'Créer')}
                </Button>
              )}
              
              {appointment && !isEditing && (
                <Button
                  type="button"
                  onClick={() => setIsEditing(true)}
                >
                  Modifier
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
