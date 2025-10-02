'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, FileText, User, Stethoscope, Bell } from 'lucide-react'
import { AppointmentWithRelations, Patient } from '@/types'
import { formatDateTime } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function PatientPortalPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [upcomingAppointments, setUpcomingAppointments] = useState<AppointmentWithRelations[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated' && session?.user) {
      // Redirect staff to dashboard
      if (session.user.role !== 'PATIENT') {
        router.push('/dashboard')
        return
      }

      loadPatientData()
    }
  }, [session, status, router])

  const loadPatientData = async () => {
    try {
      setIsLoading(true)
      
      // Load patient profile
      const patientResponse = await fetch('/api/patient/profile')
      if (patientResponse.ok) {
        const patientData = await patientResponse.json()
        setPatient(patientData)
      }

      // Load upcoming appointments
      const now = new Date()
      const appointmentsResponse = await fetch(
        `/api/patient/appointments?from=${now.toISOString()}`
      )
      if (appointmentsResponse.ok) {
        const appointmentsData = await appointmentsResponse.json()
        setUpcomingAppointments(appointmentsData.slice(0, 3))
      }
    } catch (error) {
      console.error('Error loading patient data:', error)
      toast.error('Erreur lors du chargement des données')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelAppointment = async (appointmentId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      return
    }

    try {
      const response = await fetch(`/api/appointments/${appointmentId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason: 'Annulé par le patient' }),
      })

      if (response.ok) {
        toast.success('Rendez-vous annulé')
        loadPatientData()
      } else {
        toast.error('Erreur lors de l\'annulation')
      }
    } catch (error) {
      toast.error('Erreur lors de l\'annulation')
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!session?.user || !patient) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-neutral-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Stethoscope className="h-8 w-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-primary-600">Portail Patient</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.push('/auth/signin')}
              >
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-2xl font-bold text-neutral-800 mb-2">
            Bonjour {patient.firstName} {patient.lastName}
          </h2>
          <p className="text-neutral-600">
            Bienvenue dans votre espace patient. Gérez vos rendez-vous et consultez vos informations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
                <CardDescription>
                  Gérez vos rendez-vous et vos documents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    className="h-20 flex-col"
                    onClick={() => router.push('/patient/portal/appointments/new')}
                  >
                    <Calendar className="h-6 w-6 mb-2" />
                    Prendre RDV
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => router.push('/patient/portal/appointments')}
                  >
                    <Clock className="h-6 w-6 mb-2" />
                    Mes RDV
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => router.push('/patient/portal/invoices')}
                  >
                    <FileText className="h-6 w-6 mb-2" />
                    Mes Factures
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => router.push('/patient/portal/profile')}
                  >
                    <User className="h-6 w-6 mb-2" />
                    Mon Profil
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Appointments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Prochains rendez-vous
                </CardTitle>
                <CardDescription>
                  Vos prochains rendez-vous programmés
                </CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingAppointments.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                    <p className="text-neutral-500 mb-4">Aucun rendez-vous à venir</p>
                    <Button onClick={() => router.push('/patient/portal/appointments/new')}>
                      Prendre un rendez-vous
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {upcomingAppointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: appointment.practitioner.color || '#5F6E8D' }}
                          />
                          <div>
                            <p className="font-medium">
                              {appointment.practitioner.user.name}
                            </p>
                            <p className="text-sm text-neutral-600">
                              {appointment.service.name}
                            </p>
                            <p className="text-sm text-neutral-500">
                              {formatDateTime(appointment.start)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            appointment.status === 'CONFIRMED' 
                              ? 'bg-green-100 text-green-800'
                              : appointment.status === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {appointment.status === 'CONFIRMED' && 'Confirmé'}
                            {appointment.status === 'PENDING' && 'En attente'}
                            {appointment.status === 'CANCELLED' && 'Annulé'}
                          </span>
                          
                          {appointment.status !== 'CANCELLED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelAppointment(appointment.id)}
                            >
                              Annuler
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => router.push('/patient/portal/appointments')}
                    >
                      Voir tous mes rendez-vous
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Patient Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Mes informations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-neutral-500">Nom complet</p>
                  <p className="text-neutral-900">{patient.firstName} {patient.lastName}</p>
                </div>
                
                {patient.email && (
                  <div>
                    <p className="text-sm font-medium text-neutral-500">Email</p>
                    <p className="text-neutral-900">{patient.email}</p>
                  </div>
                )}
                
                {patient.phone && (
                  <div>
                    <p className="text-sm font-medium text-neutral-500">Téléphone</p>
                    <p className="text-neutral-900">{patient.phone}</p>
                  </div>
                )}
                
                {patient.birthDate && (
                  <div>
                    <p className="text-sm font-medium text-neutral-500">Date de naissance</p>
                    <p className="text-neutral-900">
                      {new Date(patient.birthDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                )}
                
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => router.push('/patient/portal/profile')}
                >
                  Modifier mes informations
                </Button>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="h-5 w-5 mr-2" />
                  Contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm">
                    <strong>Téléphone:</strong><br />
                    01 23 45 67 89
                  </p>
                  <p className="text-sm">
                    <strong>Email:</strong><br />
                    contact@cabinet-dentaire.fr
                  </p>
                  <p className="text-sm">
                    <strong>Urgences:</strong><br />
                    En cas d'urgence, appelez le 15
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <Card>
              <CardHeader>
                <CardTitle>Liens utiles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link
                  href="/patient/portal/appointments/new"
                  className="block text-sm text-primary-600 hover:text-primary-700"
                >
                  → Prendre un rendez-vous
                </Link>
                <Link
                  href="/patient/portal/appointments"
                  className="block text-sm text-primary-600 hover:text-primary-700"
                >
                  → Mes rendez-vous
                </Link>
                <Link
                  href="/patient/portal/invoices"
                  className="block text-sm text-primary-600 hover:text-primary-700"
                >
                  → Mes factures
                </Link>
                <Link
                  href="/patient/portal/documents"
                  className="block text-sm text-primary-600 hover:text-primary-700"
                >
                  → Mes documents
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
