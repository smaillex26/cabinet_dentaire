'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { DashboardStats, AppointmentWithRelations } from '@/types'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Users, DollarSign, TrendingUp, Clock, AlertCircle } from 'lucide-react'
import { formatDateTime, formatCurrency } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [todayAppointments, setTodayAppointments] = useState<AppointmentWithRelations[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated' && session?.user) {
      // Redirect patients to their portal
      if (session.user.role === 'PATIENT') {
        router.push('/patient/portal')
        return
      }

      loadDashboardData()
    }
  }, [session, status, router])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)
      
      // Load dashboard stats
      const statsResponse = await fetch('/api/dashboard/stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }

      // Load today's appointments
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const appointmentsResponse = await fetch(
        `/api/appointments?from=${today.toISOString()}&to=${tomorrow.toISOString()}`
      )
      if (appointmentsResponse.ok) {
        const appointmentsData = await appointmentsResponse.json()
        setTodayAppointments(appointmentsData)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      toast.error('Erreur lors du chargement des données')
    } finally {
      setIsLoading(false)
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

  if (!session?.user) {
    return null
  }

  const getWelcomeMessage = () => {
    const role = session.user.role
    const name = session.user.name || 'Utilisateur'
    
    switch (role) {
      case 'ADMIN':
        return `Bienvenue, ${name}. Vous avez accès à toutes les fonctionnalités du cabinet.`
      case 'PRACTITIONER':
        return `Bonjour Dr. ${name}. Voici votre planning d'aujourd'hui.`
      case 'ASSISTANT':
        return `Bonjour ${name}. Voici les rendez-vous d'aujourd'hui.`
      default:
        return `Bienvenue, ${name}.`
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-neutral-800 mb-2">
            Tableau de bord
          </h1>
          <p className="text-neutral-600">
            {getWelcomeMessage()}
          </p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">RDV Aujourd'hui</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.todayAppointments}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.pendingAppointments} en attente de confirmation
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Patients</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalPatients}</div>
                <p className="text-xs text-muted-foreground">
                  Total des patients enregistrés
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenus du mois</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(stats.monthlyRevenue)}</div>
                <p className="text-xs text-muted-foreground">
                  +12% par rapport au mois dernier
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Taux d'occupation</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(stats.occupancyRate)}%</div>
                <p className="text-xs text-muted-foreground">
                  Moyenne sur 7 jours
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Today's Appointments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Rendez-vous d'aujourd'hui
              </CardTitle>
              <CardDescription>
                {todayAppointments.length} rendez-vous programmés
              </CardDescription>
            </CardHeader>
            <CardContent>
              {todayAppointments.length === 0 ? (
                <p className="text-neutral-500 text-center py-4">
                  Aucun rendez-vous aujourd'hui
                </p>
              ) : (
                <div className="space-y-3">
                  {todayAppointments.slice(0, 5).map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: appointment.practitioner.color || '#5F6E8D' }}
                        />
                        <div>
                          <p className="font-medium">
                            {appointment.patient.firstName} {appointment.patient.lastName}
                          </p>
                          <p className="text-sm text-neutral-600">
                            {appointment.service.name}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatDateTime(appointment.start).split(' ')[1]}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {appointment.practitioner.user.name}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {todayAppointments.length > 5 && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => router.push('/dashboard/appointments')}
                    >
                      Voir tous les rendez-vous ({todayAppointments.length})
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
              <CardDescription>
                Accès direct aux fonctionnalités principales
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full justify-start"
                onClick={() => router.push('/dashboard/appointments')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Gestion des rendez-vous
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/dashboard/patients')}
              >
                <Users className="h-4 w-4 mr-2" />
                Gestion des patients
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/dashboard/invoices')}
              >
                <DollarSign className="h-4 w-4 mr-2" />
                Facturation
              </Button>
              
              {session.user.role === 'ADMIN' && (
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => router.push('/dashboard/settings')}
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Paramètres du cabinet
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <CardDescription>
              Dernières actions effectuées dans le système
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { action: 'Nouveau rendez-vous créé', patient: 'Marie Dupont', time: 'Il y a 10 min' },
                { action: 'Facture émise', patient: 'Jean Martin', time: 'Il y a 25 min' },
                { action: 'Patient enregistré', patient: 'Sophie Leroy', time: 'Il y a 1h' },
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                  <div>
                    <p className="font-medium">{activity.action}</p>
                    <p className="text-sm text-neutral-600">{activity.patient}</p>
                  </div>
                  <p className="text-sm text-neutral-500">{activity.time}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
