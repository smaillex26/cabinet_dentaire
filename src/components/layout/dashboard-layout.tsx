'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { 
  Calendar, 
  Users, 
  DollarSign, 
  Settings, 
  Stethoscope, 
  Menu, 
  X, 
  LogOut,
  User,
  Bell
} from 'lucide-react'
import { UserRole } from '@prisma/client'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: session } = useSession()
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  const getNavigationItems = () => {
    const items = [
      {
        name: 'Tableau de bord',
        href: '/dashboard',
        icon: Calendar,
      },
    ]

    if (session?.user?.role !== 'PRACTITIONER') {
      items.push(
        {
          name: 'Rendez-vous',
          href: '/dashboard/appointments',
          icon: Calendar,
        },
        {
          name: 'Patients',
          href: '/dashboard/patients',
          icon: Users,
        }
      )
    } else {
      items.push(
        {
          name: 'Mon Planning',
          href: '/dashboard/appointments',
          icon: Calendar,
        },
        {
          name: 'Mes Patients',
          href: '/dashboard/patients',
          icon: Users,
        }
      )
    }

    items.push({
      name: 'Facturation',
      href: '/dashboard/invoices',
      icon: DollarSign,
    })

    if (session?.user?.role === 'ADMIN') {
      items.push(
        {
          name: 'Services',
          href: '/dashboard/services',
          icon: Stethoscope,
        },
        {
          name: 'Paramètres',
          href: '/dashboard/settings',
          icon: Settings,
        }
      )
    }

    return items
  }

  const navigationItems = getNavigationItems()

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center space-x-2">
              <Stethoscope className="h-6 w-6 text-primary-600" />
              <span className="text-lg font-semibold">Cabinet</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <nav className="p-4 space-y-2">
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center space-x-3 px-3 py-2 rounded-md text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white border-r border-neutral-200">
          <div className="flex items-center space-x-2 p-4 border-b">
            <Stethoscope className="h-6 w-6 text-primary-600" />
            <span className="text-lg font-semibold">Cabinet Dentaire</span>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center space-x-3 px-3 py-2 rounded-md text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
          
          <div className="p-4 border-t">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 truncate">
                  {session?.user?.name}
                </p>
                <p className="text-xs text-neutral-500 truncate">
                  {session?.user?.role}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="w-full justify-start text-neutral-600 hover:text-neutral-900"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="bg-white border-b border-neutral-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
              <h1 className="text-xl font-semibold text-neutral-900">
                {typeof window !== 'undefined' && window.location.pathname.split('/').pop()?.replace('-', ' ')}
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon">
                <Bell className="h-4 w-4" />
              </Button>
              
              <div className="hidden lg:flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    {session?.user?.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {session?.user?.role}
                  </p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="hidden lg:flex text-neutral-600 hover:text-neutral-900"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
