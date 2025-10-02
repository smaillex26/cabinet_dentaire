import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Users, Stethoscope, Shield, Clock, MapPin, Phone, Mail } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-neutral-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Stethoscope className="h-8 w-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-primary-600">Cabinet Dentaire</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/auth/signin">
                <Button variant="outline">Connexion</Button>
              </Link>
              <Link href="/patient/portal">
                <Button>Portail Patient</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-5xl font-bold text-neutral-800 mb-6">
            Votre santé bucco-dentaire,
            <span className="text-primary-600"> notre priorité</span>
          </h2>
          <p className="text-xl text-neutral-600 mb-8 max-w-3xl mx-auto">
            Cabinet dentaire moderne avec une équipe de professionnels qualifiés 
            pour prendre soin de votre sourire et de votre bien-être.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/patient/portal">
              <Button size="lg" className="px-8">
                <Calendar className="h-5 w-5 mr-2" />
                Prendre RDV
              </Button>
            </Link>
            <Link href="#services">
              <Button variant="outline" size="lg" className="px-8">
                Nos Services
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-neutral-800 mb-4">
              Pourquoi choisir notre cabinet ?
            </h3>
            <p className="text-lg text-neutral-600">
              Une approche moderne et personnalisée pour vos soins dentaires
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Clock className="h-12 w-12 text-primary-600 mb-4" />
                <CardTitle>Rendez-vous en ligne</CardTitle>
                <CardDescription>
                  Réservez votre créneau 24h/24 depuis notre portail patient
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card>
              <CardHeader>
                <Users className="h-12 w-12 text-primary-600 mb-4" />
                <CardTitle>Équipe qualifiée</CardTitle>
                <CardDescription>
                  Des praticiens expérimentés et à l'écoute de vos besoins
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card>
              <CardHeader>
                <Shield className="h-12 w-12 text-primary-600 mb-4" />
                <CardTitle>Technologies modernes</CardTitle>
                <CardDescription>
                  Équipements de pointe pour des soins de qualité
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 bg-neutral-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-neutral-800 mb-4">
              Nos Services
            </h3>
            <p className="text-lg text-neutral-600">
              Des soins complets pour tous vos besoins dentaires
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Consultation",
                description: "Examen complet et diagnostic personnalisé",
                icon: Stethoscope
              },
              {
                title: "Soins conservateurs",
                description: "Caries, couronnes, bridges et inlays",
                icon: Shield
              },
              {
                title: "Parodontologie",
                description: "Traitement des maladies des gencives",
                icon: Users
              },
              {
                title: "Esthétique",
                description: "Blanchiment, facettes et sourire parfait",
                icon: Shield
              },
              {
                title: "Chirurgie",
                description: "Extractions et implants dentaires",
                icon: Stethoscope
              },
              {
                title: "Orthodontie",
                description: "Alignement dentaire pour adultes et enfants",
                icon: Users
              }
            ].map((service, index) => (
              <Card key={index}>
                <CardHeader>
                  <service.icon className="h-8 w-8 text-primary-600 mb-2" />
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h3 className="text-3xl font-bold mb-6">Contactez-nous</h3>
              <p className="text-lg mb-8">
                Notre équipe est à votre disposition pour répondre à vos questions 
                et vous accompagner dans vos soins dentaires.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5" />
                  <span>123 Rue de la Santé, 75001 Paris</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5" />
                  <span>01 23 45 67 89</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5" />
                  <span>contact@cabinet-dentaire.fr</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-8">
              <h4 className="text-xl font-semibold mb-4">Horaires d'ouverture</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Lundi - Vendredi</span>
                  <span>9h00 - 18h00</span>
                </div>
                <div className="flex justify-between">
                  <span>Samedi</span>
                  <span>9h00 - 12h00</span>
                </div>
                <div className="flex justify-between">
                  <span>Dimanche</span>
                  <span>Fermé</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Stethoscope className="h-6 w-6" />
                <span className="text-lg font-semibold">Cabinet Dentaire</span>
              </div>
              <p className="text-neutral-400">
                Votre partenaire santé bucco-dentaire depuis plus de 20 ans.
              </p>
            </div>
            
            <div>
              <h5 className="font-semibold mb-4">Services</h5>
              <ul className="space-y-2 text-neutral-400">
                <li>Consultation</li>
                <li>Soins conservateurs</li>
                <li>Parodontologie</li>
                <li>Esthétique</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold mb-4">Patient</h5>
              <ul className="space-y-2 text-neutral-400">
                <li><Link href="/patient/portal" className="hover:text-white">Portail Patient</Link></li>
                <li><Link href="/patient/portal/appointments" className="hover:text-white">Mes RDV</Link></li>
                <li><Link href="/patient/portal/invoices" className="hover:text-white">Mes Factures</Link></li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-semibold mb-4">Légal</h5>
              <ul className="space-y-2 text-neutral-400">
                <li><Link href="/privacy" className="hover:text-white">Confidentialité</Link></li>
                <li><Link href="/terms" className="hover:text-white">CGU</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-neutral-700 mt-8 pt-8 text-center text-neutral-400">
            <p>&copy; 2024 Cabinet Dentaire. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
