# Cabinet Dentaire - Application de Gestion

Application web complète pour la gestion d'un cabinet dentaire multi-praticiens avec portail patient, prise de rendez-vous, planning, notifications et facturation.

## 🚀 Fonctionnalités

### Pour le Personnel du Cabinet
- **Dashboard complet** avec statistiques en temps réel
- **Gestion des rendez-vous** avec calendrier interactif (FullCalendar)
- **Gestion des patients** avec DPI simplifié
- **Facturation** avec génération de PDF
- **Gestion des praticiens** et des services
- **Système de notifications** (email + SMS)
- **Export/Import iCal** pour les calendriers

### Pour les Patients
- **Portail patient** accessible 24h/24
- **Prise de rendez-vous en ligne**
- **Consultation de l'historique**
- **Téléchargement des factures PDF**
- **Annulation de rendez-vous**

### Fonctionnalités Techniques
- **Authentification sécurisée** (NextAuth + JWT)
- **Prévention des conflits** de planning
- **Templates d'emails** responsive
- **Génération de PDF** pour factures et ordres
- **Export iCal** des calendriers
- **Tests automatisés** (Vitest + Playwright)
- **Interface responsive** et accessible

## 🛠️ Stack Technique

- **Frontend**: Next.js 14 (App Router) + TypeScript
- **UI**: TailwindCSS + composants personnalisés
- **Base de données**: PostgreSQL + Prisma ORM
- **Authentification**: NextAuth.js + JWT
- **Calendrier**: FullCalendar avec drag & drop
- **Emails**: Nodemailer avec templates MJML
- **PDF**: PDFKit pour génération de documents
- **Tests**: Vitest (unitaires) + Playwright (E2E)
- **Déploiement**: Docker Compose

## 🎨 Identité Visuelle

- **Couleur principale**: #5F6E8D (bleu-gris)
- **Couleurs neutres**: #B2B2B2, #E6E6E6
- **Style**: Sobre, médical, minimaliste
- **Accessibilité**: Conforme WCAG AA

## 📦 Installation

### Prérequis
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL (optionnel pour développement local)

### Installation Rapide avec Docker

```bash
# Cloner le projet
git clone <repository-url>
cd cabinet_dentaire

# Copier les variables d'environnement
cp env.example .env

# Lancer l'application
docker compose up --build
```

L'application sera accessible sur http://localhost:3000

### Installation Locale

```bash
# Installer les dépendances
npm install

# Configurer la base de données
cp env.example .env
# Éditer .env avec vos paramètres

# Initialiser la base de données
npm run db:generate
npm run db:push
npm run db:seed

# Lancer en développement
npm run dev
```

## 🔧 Configuration

### Variables d'Environnement

```env
# Base de données
DATABASE_URL="postgresql://postgres:password@localhost:5432/cabinet_dentaire?schema=public"

# Authentification
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Email (SMTP)
SMTP_HOST="localhost"
SMTP_PORT="1025"
SMTP_USER=""
SMTP_PASSWORD=""
SMTP_FROM="noreply@cabinet-dentaire.com"

# SMS (optionnel)
SMS_PROVIDER="mock" # ou "twilio"
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""

# Application
BASE_URL="http://localhost:3000"
UPLOAD_DIR="./uploads"
```

### Services Docker

- **Web**: http://localhost:3000 (Application Next.js)
- **PostgreSQL**: localhost:5432 (Base de données)
- **MailHog**: http://localhost:8025 (Interface email de test)
- **Redis**: localhost:6379 (Cache et queues)

## 👥 Comptes de Test

Après le seeding de la base de données :

### Personnel
- **Admin**: admin@cabinet-dentaire.fr / admin123
- **Praticien 1**: dr.martin@cabinet-dentaire.fr / practitioner123
- **Praticien 2**: dr.bernard@cabinet-dentaire.fr / practitioner123
- **Assistant**: assistant@cabinet-dentaire.fr / assistant123

### Patients
- **Patient 1**: patient1@test.com / patient123
- **Patient 2**: patient2@test.com / patient123
- **Patient 3**: patient3@test.com / patient123
- **Patient 4**: patient4@test.com / patient123
- **Patient 5**: patient5@test.com / patient123

## 🧪 Tests

### Tests Unitaires (Vitest)
```bash
npm run test
```

### Tests E2E (Playwright)
```bash
npm run test:e2e
```

### Tests de Recouvrement
```bash
npm run test:coverage
```

## 📱 Utilisation

### Pour les Administrateurs
1. Connectez-vous avec le compte admin
2. Configurez les praticiens, services et salles
3. Gérez les paramètres du cabinet
4. Supervisez l'activité via le dashboard

### Pour les Praticiens
1. Accédez à votre planning personnel
2. Consultez vos patients et leurs historiques
3. Gérez vos créneaux de disponibilité
4. Consultez vos statistiques

### Pour les Assistants
1. Gérez le planning global
2. Accueillez les patients
3. Traitez la facturation
4. Gère les rendez-vous

### Pour les Patients
1. Accédez au portail patient
2. Prenez rendez-vous en ligne
3. Consultez votre historique
4. Téléchargez vos factures

## 🔐 Sécurité

- **Mots de passe** : Chiffrement bcrypt
- **Sessions** : JWT httpOnly
- **Validation** : Zod sur toutes les entrées
- **Rate limiting** : Protection contre les attaques
- **RGPD** : Conformité et consentements

## 📊 Monitoring

- **Logs** : Journalisation des actions importantes
- **Métriques** : Taux d'occupation, revenus
- **Alertes** : Notifications automatiques
- **Audit** : Traçabilité des modifications

## 🚀 Déploiement

### Production avec Docker

```bash
# Build et déploiement
docker compose -f docker-compose.prod.yml up --build -d

# Migrations
docker compose exec web npm run db:migrate

# Seeding (optionnel)
docker compose exec web npm run db:seed
```

### Variables d'Environnement Production

```env
NODE_ENV=production
DATABASE_URL="postgresql://user:password@db:5432/cabinet_dentaire"
NEXTAUTH_SECRET="your-production-secret"
SMTP_HOST="your-smtp-server"
SMTP_USER="your-smtp-user"
SMTP_PASSWORD="your-smtp-password"
```

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou problème :
- Email : support@cabinet-dentaire.fr
- Documentation : [Wiki du projet]
- Issues : [GitHub Issues]

## 🗺️ Roadmap

- [ ] Application mobile (React Native)
- [ ] Intégration avec logiciels comptables
- [ ] Système de paiement en ligne
- [ ] Télémédecine
- [ ] IA pour optimisation du planning
- [ ] Multi-langues (EN, ES)

---

**Cabinet Dentaire** - Votre partenaire pour une gestion moderne et efficace de votre cabinet dentaire.
