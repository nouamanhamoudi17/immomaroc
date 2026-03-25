# 🏠 ImmoMaroc — Plateforme Immobilière

**ImmoMaroc** est une plateforme immobilière complète pour le Maroc, disponible en 🇫🇷 Français, 🇲🇦 Arabe et 🇬🇧 Anglais, permettant la vente et la location de biens immobiliers.

---

## 📋 Table des matières
1. [Prérequis](#-prérequis)
2. [Structure du projet](#-structure-du-projet)
3. [Installation Backend (Laravel)](#-installation-backend-laravel)
4. [Installation Frontend (React)](#-installation-frontend-react)
5. [Configuration](#️-configuration)
6. [Base de données](#-base-de-données)
7. [Comptes de démonstration](#-comptes-de-démonstration)
8. [Routes API](#-routes-api)
9. [Rôles utilisateurs](#-rôles-utilisateurs)
10. [Fonctionnalités](#-fonctionnalités)
11. [Stack technique](#-stack-technique)
12. [Déploiement en production](#-déploiement-en-production)

---

## 🔧 Prérequis

| Outil        | Version minimale |
|--------------|-----------------|
| PHP          | 8.1+            |
| Composer     | 2.x             |
| Node.js      | 18+             |
| npm/yarn     | 9+              |
| MySQL        | 8.0+            |
| Git          | 2.x             |

---

## 📁 Structure du projet

```
immomaroc/
├── backend/              # Laravel 10 API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Api/              # Contrôleurs API publics & auth
│   │   │   │   │   ├── AuthController.php
│   │   │   │   │   ├── PropertyController.php
│   │   │   │   │   ├── FavoriteController.php
│   │   │   │   │   ├── MessageController.php
│   │   │   │   │   └── VisitRentController.php
│   │   │   │   └── Admin/            # Contrôleurs admin
│   │   │   │       └── AdminController.php
│   │   │   └── Middleware/
│   │   │       └── AdminMiddleware.php
│   │   ├── Mail/                     # Templates email
│   │   └── Models/                   # Modèles Eloquent
│   ├── database/
│   │   ├── migrations/               # 3 fichiers de migration
│   │   └── seeders/                  # Données de démonstration
│   ├── resources/views/emails/       # Templates email Blade
│   ├── routes/
│   │   ├── api.php                   # Toutes les routes API
│   │   └── web.php
│   └── .env.example
│
└── frontend/             # React 18 + Vite
    ├── src/
    │   ├── components/
    │   │   ├── layout/               # Navbar, Footer, AdminLayout
    │   │   └── property/             # PropertyCard, SearchBar, PropertyMap
    │   ├── context/
    │   │   └── AuthContext.jsx       # Gestion auth globale
    │   ├── i18n/
    │   │   └── index.js              # AR + FR + EN translations
    │   ├── pages/
    │   │   ├── admin/                # 5 pages admin
    │   │   ├── HomePage.jsx
    │   │   ├── PropertiesPage.jsx
    │   │   ├── PropertyDetailPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── FavoritesPage.jsx
    │   │   ├── MessagesPage.jsx
    │   │   ├── MyPropertiesPage.jsx
    │   │   ├── CreatePropertyPage.jsx
    │   │   ├── ProfilePage.jsx
    │   │   └── VisitsPage.jsx
    │   └── services/
    │       └── api.js                # Toutes les fonctions API Axios
    ├── tailwind.config.js
    ├── vite.config.js
    └── .env.example
```

---

## 🚀 Installation Backend (Laravel)

### 1. Cloner et installer les dépendances

```bash
cd immomaroc/backend

# Installer les dépendances PHP
composer install

# Copier le fichier d'environnement
cp .env.example .env

# Générer la clé d'application
php artisan key:generate
```

### 2. Configurer la base de données

Créez une base de données MySQL :

```sql
CREATE DATABASE immomaroc CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'immomaroc'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON immomaroc.* TO 'immomaroc'@'localhost';
FLUSH PRIVILEGES;
```

Mettez à jour `.env` :

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=immomaroc
DB_USERNAME=immomaroc
DB_PASSWORD=votre_mot_de_passe
```

### 3. Exécuter les migrations et seeders

```bash
# Créer les tables
php artisan migrate

# Insérer les données de démonstration (villes marocaines + comptes test)
php artisan db:seed

# OU en une seule commande :
php artisan migrate --seed
```

### 4. Configurer le stockage

```bash
# Créer le lien symbolique pour les images uploadées
php artisan storage:link
```

### 5. Lancer le serveur de développement

```bash
php artisan serve
# → API disponible sur http://localhost:8000
```

---

## ⚛️ Installation Frontend (React)

### 1. Installer les dépendances

```bash
cd immomaroc/frontend

# Installer les paquets npm
npm install

# Copier le fichier d'environnement
cp .env.example .env
```

### 2. Configurer les variables d'environnement

```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=ImmoMaroc
```

### 3. Lancer le serveur de développement

```bash
npm run dev
# → Frontend disponible sur http://localhost:3000
```

### 4. Build de production

```bash
npm run build
# → Fichiers statiques dans /dist
```

---

## ⚙️ Configuration

### Google OAuth (Connexion Google)

1. Allez sur [Google Cloud Console](https://console.cloud.google.com)
2. Créez un projet ou sélectionnez-en un existant
3. Activez l'API **Google+ API** (People API)
4. Dans **Credentials**, créez des **OAuth 2.0 Client IDs**
5. Ajoutez l'URI de redirection : `http://localhost:8000/api/auth/google/callback`
6. Copiez **Client ID** et **Client Secret** dans `.env` :

```env
GOOGLE_CLIENT_ID=votre-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=votre-client-secret
GOOGLE_REDIRECT_URL=http://localhost:8000/api/auth/google/callback
```

### Google Maps (Carte)

1. Allez sur [Google Cloud Console](https://console.cloud.google.com)
2. Activez **Maps JavaScript API**
3. Créez une clé API et copiez-la :

```env
# backend/.env
GOOGLE_MAPS_API_KEY=votre-cle-api

# frontend/.env
VITE_GOOGLE_MAPS_API_KEY=votre-cle-api
```

> ℹ️ La carte utilise **OpenStreetMap (Leaflet)** par défaut, sans clé API requise.

### Configuration email (SMTP)

Pour les notifications par email :

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=votre@gmail.com
MAIL_PASSWORD=mot_de_passe_application
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@immomaroc.ma
MAIL_FROM_NAME=ImmoMaroc
```

---

## 🗄️ Base de données

### Tables créées

| Table             | Description                                    |
|-------------------|------------------------------------------------|
| `users`           | Utilisateurs (admin, agent, propriétaire, client) |
| `properties`      | Annonces immobilières avec tous les détails    |
| `property_images` | Images des propriétés (multiples par annonce)  |
| `favorites`       | Table pivot utilisateur ↔ propriété favorite   |
| `messages`        | Messages entre utilisateurs                    |
| `visit_requests`  | Demandes de visites                            |
| `rent_requests`   | Demandes de location                           |
| `bulk_emails`     | Historique des emails groupés                  |
| `cities`          | 12 villes marocaines avec coordonnées GPS      |
| `property_views`  | Statistiques de vues des propriétés            |

### Schéma simplifié

```
users ──────────┬──── properties ──── property_images
                │          │
                │          ├──── favorites (pivot)
                │          ├──── messages
                │          ├──── visit_requests
                │          └──── rent_requests
                │
                └──── bulk_emails
```

---

## 👥 Comptes de démonstration

Après `php artisan db:seed` :

| Rôle          | Email                       | Mot de passe   |
|---------------|-----------------------------|----------------|
| Admin         | admin@immomaroc.ma          | Admin@1234     |
| Agent         | agent@immomaroc.ma          | Agent@1234     |
| Propriétaire  | owner@immomaroc.ma          | Owner@1234     |
| Client        | client@immomaroc.ma         | Client@1234    |

---

## 🛣️ Routes API

### Authentification (`/api/auth/`)

| Méthode | Route                    | Description               | Auth |
|---------|--------------------------|---------------------------|------|
| POST    | `/auth/register`         | Inscription               | ❌    |
| POST    | `/auth/login`            | Connexion                 | ❌    |
| GET     | `/auth/google`           | Redirection OAuth Google  | ❌    |
| GET     | `/auth/google/callback`  | Callback OAuth Google     | ❌    |
| POST    | `/auth/logout`           | Déconnexion               | ✅    |
| GET     | `/auth/me`               | Profil utilisateur actuel | ✅    |
| POST    | `/auth/profile`          | Mettre à jour le profil   | ✅    |
| POST    | `/auth/change-password`  | Changer le mot de passe   | ✅    |

### Propriétés (`/api/properties/`)

| Méthode | Route                        | Description                  | Auth  |
|---------|------------------------------|------------------------------|-------|
| GET     | `/properties`                | Lister les propriétés (filtrées) | ❌ |
| GET     | `/properties/featured`       | Propriétés à la une          | ❌    |
| GET     | `/properties/{id}`           | Détail d'une propriété       | ❌    |
| GET     | `/properties/my/listings`    | Mes annonces                 | ✅    |
| POST    | `/properties`                | Créer une annonce            | ✅    |
| POST    | `/properties/{id}`           | Mettre à jour                | ✅    |
| DELETE  | `/properties/{id}`           | Supprimer                    | ✅    |
| DELETE  | `/properties/images/{id}`    | Supprimer une image          | ✅    |

### Paramètres de filtrage pour `GET /properties` :
- `listing_type` : `sale` ou `rent`
- `property_type` : `apartment`, `villa`, `house`, `shop`, `office`, `land`, `warehouse`, `riad`, `studio`, `duplex`
- `city` : nom de la ville
- `min_price`, `max_price` : plage de prix
- `bedrooms` : nombre minimum de chambres
- `min_area`, `max_area` : superficie en m²
- `search` : texte libre (titre, description, adresse)
- `sort_by` : `price`, `created_at`, `views_count`
- `sort_dir` : `asc` ou `desc`
- `page`, `per_page` : pagination

### Favoris, Messages, Visites, Locations

| Méthode | Route                          | Description                    |
|---------|--------------------------------|--------------------------------|
| GET     | `/favorites`                   | Mes favoris                    |
| POST    | `/favorites/{id}/toggle`       | Ajouter/retirer des favoris    |
| GET     | `/messages/conversations`      | Liste des conversations        |
| GET     | `/messages/thread/{userId}`    | Messages avec un utilisateur   |
| POST    | `/messages`                    | Envoyer un message             |
| POST    | `/visits`                      | Demander une visite            |
| GET     | `/visits/my`                   | Mes demandes de visites        |
| POST    | `/rent-requests`               | Demander une location          |
| GET     | `/rent-requests/my`            | Mes demandes de location       |

### Admin (`/api/admin/`) — Rôle Admin requis

| Méthode | Route                                | Description                    |
|---------|--------------------------------------|--------------------------------|
| GET     | `/admin/stats`                       | Statistiques du dashboard      |
| GET     | `/admin/analytics`                   | Données analytiques            |
| GET     | `/admin/users`                       | Lister tous les utilisateurs   |
| PATCH   | `/admin/users/{id}`                  | Modifier rôle/statut           |
| DELETE  | `/admin/users/{id}`                  | Supprimer un utilisateur       |
| GET     | `/admin/properties`                  | Toutes les propriétés          |
| POST    | `/admin/properties/{id}/approve`     | Approuver une annonce          |
| POST    | `/admin/properties/{id}/reject`      | Rejeter une annonce            |
| POST    | `/admin/properties/{id}/toggle-featured` | Activer/désactiver vedette |
| POST    | `/admin/bulk-email`                  | Envoyer un email groupé        |

---

## 👤 Rôles utilisateurs

### Admin
- ✅ Accès complet à tout
- ✅ Approuver/rejeter les annonces
- ✅ Gérer les utilisateurs (rôle, statut, suppression)
- ✅ Voir les statistiques et analyses
- ✅ Envoyer des emails groupés
- ✅ Mettre en avant des propriétés

### Agent Immobilier
- ✅ Publier plusieurs annonces (après approbation admin)
- ✅ Gérer ses propres annonces
- ✅ Communiquer avec les clients
- ✅ Voir les demandes de visite pour ses biens

### Propriétaire
- ✅ Publier ses propriétés (après approbation admin)
- ✅ Gérer ses annonces
- ✅ Recevoir les demandes de visite/location

### Client
- ✅ Parcourir les annonces
- ✅ Sauvegarder des favoris
- ✅ Envoyer des messages aux propriétaires/agents
- ✅ Demander des visites
- ✅ Faire des demandes de location

---

## ✨ Fonctionnalités

### Frontend
- 🌍 **Multilingue** : Français, Arabe (RTL), Anglais
- 🗺️ **Carte interactive** : Leaflet avec marqueurs de prix
- 🔍 **Recherche avancée** : 8+ filtres combinables
- 📱 **Responsive** : Desktop, tablette, mobile
- 🖼️ **Galerie d'images** : Lightbox + miniatures
- ❤️ **Favoris** en temps réel
- 💬 **Messagerie** en temps réel (polling)
- 📊 **Dashboard admin** avec graphiques Recharts
- 🌙 Animations et transitions fluides

### Backend
- 🔐 **Authentification** JWT (Sanctum) + Google OAuth
- 📁 **Upload multiple** d'images (stockage local)
- ✅ **Workflow d'approbation** des annonces
- 📧 **Notifications email** (approbation, emails groupés)
- 📈 **Analytics** : tendances mensuelles, top villes
- 🔒 **RBAC** : contrôle d'accès par rôle
- 🌐 **CORS** configuré pour React
- 🗑️ **Soft deletes** sur users et propriétés

---

## 🏗️ Stack technique

### Backend
| Technologie   | Version | Usage                         |
|---------------|---------|-------------------------------|
| Laravel       | 10.x    | Framework PHP                 |
| Sanctum       | 3.x     | Authentification API tokens   |
| Socialite     | 5.x     | Google OAuth                  |
| MySQL         | 8.x     | Base de données               |
| Eloquent ORM  | —       | Requêtes DB                   |

### Frontend
| Technologie        | Version | Usage                        |
|--------------------|---------|------------------------------|
| React              | 18.x    | Interface utilisateur        |
| Vite               | 5.x     | Bundler ultra-rapide         |
| Tailwind CSS       | 3.x     | Styles utilitaires           |
| React Router       | 6.x     | Navigation SPA               |
| TanStack Query     | 5.x     | Gestion état serveur / cache |
| Axios              | 1.x     | Requêtes HTTP                |
| React Hook Form    | 7.x     | Formulaires                  |
| React Leaflet      | 4.x     | Cartes interactives          |
| Recharts           | 2.x     | Graphiques admin             |
| i18next            | 23.x    | Internationalisation         |
| Lucide React       | —       | Icônes                       |
| React Hot Toast    | 2.x     | Notifications                |

---

## 🚢 Déploiement en production

### Backend (ex: VPS Ubuntu / Forge)

```bash
# Variables d'environnement production
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.immomaroc.ma

# Optimisation Laravel
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize

# Queue worker (pour les emails asynchrones)
php artisan queue:work --sleep=3 --tries=3

# Configuration Nginx (exemple)
server {
    listen 80;
    server_name api.immomaroc.ma;
    root /var/www/immomaroc/backend/public;
    
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    
    index index.php;
    charset utf-8;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

### Frontend (ex: Vercel / Netlify)

```bash
# Build
npm run build

# Variables d'environnement sur Vercel/Netlify
VITE_API_URL=https://api.immomaroc.ma/api

# vercel.json (redirection SPA)
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Docker (optionnel)

Un `docker-compose.yml` minimal :

```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: immomaroc
      MYSQL_USER: immomaroc
      MYSQL_PASSWORD: secret
      MYSQL_ROOT_PASSWORD: root
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    depends_on:
      - mysql
    environment:
      DB_HOST: mysql
      DB_DATABASE: immomaroc
      DB_USERNAME: immomaroc
      DB_PASSWORD: secret

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    environment:
      VITE_API_URL: http://localhost:8000/api

volumes:
  mysql_data:
```

---

## 🐛 Résolution de problèmes courants

### ❌ CORS Error
```bash
# Vérifier config/cors.php
# Ajouter votre domaine frontend dans allowed_origins
php artisan config:clear
```

### ❌ Storage files not accessible
```bash
php artisan storage:link
# Vérifier les permissions
chmod -R 775 storage bootstrap/cache
```

### ❌ Google OAuth ne fonctionne pas
```bash
# Vérifier que GOOGLE_REDIRECT_URL correspond exactement
# à l'URI configuré dans Google Console
# (http vs https, avec/sans slash final)
```

### ❌ Emails non envoyés
```bash
# Tester avec Mailtrap en développement
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=votre_user_mailtrap
MAIL_PASSWORD=votre_password_mailtrap
```

---

## 📞 Support

- 📧 Email : contact@immomaroc.ma
- 🌐 Site : https://immomaroc.ma
- 📍 Casablanca, Maroc 🇲🇦

---

*ImmoMaroc — La plateforme immobilière de référence au Maroc*  
*Fait avec ❤️ pour le Maroc 🇲🇦*
