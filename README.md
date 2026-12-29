# Portfolio Personnel — RANDRIANTINA Benefitsy Andréo

**Application Web Full-Stack | React · Node.js · Express · PostgreSQL**

Portfolio professionnel permettant de présenter mon profil, mes compétences, mes expériences, mes formations et mes réalisations, avec un espace d'administration sécurisé pour gérer dynamiquement l'ensemble des contenus.

**Repository GitHub :** [benefitsy/portfolio](https://github.com/benefitsy/portfolio)

---

## 1. Présentation du projet

Ce projet est une plateforme web personnelle Full-Stack composée de deux applications complémentaires :

- **Frontend :** interface publique et espace d'administration développés avec React et Vite.
- **Backend :** API REST développée avec Node.js et Express, utilisant PostgreSQL comme système de gestion de base de données.

L'application permet de gérer les informations du portfolio depuis un espace d'administration sans modifier directement le code source.

Le backend Express conserve le contrat d'API de l'ancien backend Spring Boot, permettant au frontend de fonctionner sans modification de ses appels API.

## 2. Technologies utilisées

### Frontend

| Technologie | Utilisation |
|---|---|
| React 18 | Interface utilisateur |
| Vite | Environnement de développement et build |
| React Router | Navigation et routage |
| Axios | Communication avec l'API |
| React Icons | Icônes |
| Bootstrap 5 | Système de grille |
| CSS personnalisé | Design et responsive |

**Polices utilisées :** Bricolage Grotesque et IBM Plex.

### Backend

| Technologie | Utilisation |
|---|---|
| Node.js | Environnement d'exécution |
| Express 4 | Framework backend |
| PostgreSQL | Base de données relationnelle |
| pg | Connexion à PostgreSQL |
| JWT | Authentification |
| bcryptjs | Hachage des mots de passe |
| Multer | Gestion des fichiers uploadés |
| Helmet | Sécurisation des en-têtes HTTP |
| CORS | Contrôle des origines autorisées |
| Rate Limiting | Limitation des requêtes |

## 3. Fonctionnalités principales

### Espace public

- Présentation personnelle (Accueil).
- Page À propos.
- Consultation des compétences techniques.
- Expériences professionnelles.
- Formations académiques.
- Réalisations et projets avec recherche et filtres par technologie.
- Formulaire de contact avec enregistrement des messages en base de données.

### Espace d'administration

Accessible via `/admin` :

- Authentification sécurisée par JWT.
- Tableau de bord avec indicateurs.
- Gestion du profil et des informations personnelles.
- Modification de la photo de profil et du CV PDF.
- Gestion des compétences.
- Gestion des expériences professionnelles.
- Gestion des formations.
- Gestion des projets et de leurs images multiples.
- Consultation, lecture et suppression des messages reçus.

Tout le contenu est chargé depuis l'API. Les modifications effectuées dans l'administration sont automatiquement répercutées sur le site public au prochain chargement des données.

## 4. Architecture du projet

```text
portfolio/
│
├── portfolio-frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── common/
│   │   │   └── layout/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── portfolio-backend-express/
│   ├── src/
│   │   ├── config/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── routes/
│   │   └── utils/
│   ├── test/
│   │   ├── unit/
│   │   └── integration/
│   ├── package.json
│   └── docker-compose.yml
│
└── README.md
```

## 5. Installation et démarrage

### Prérequis

- Node.js ≥ 20.19 (Frontend) et ≥ 18.17 (Backend).
- npm.
- PostgreSQL.
- Docker et Docker Compose (facultatifs, pour la base de données).

### 5.1. Cloner le repository

```bash
git clone https://github.com/benefitsy/portfolio.git
cd portfolio
```

### 5.2. Configurer et démarrer le Backend

Accéder au dossier backend :

```bash
cd portfolio-backend-express
npm install
```

Créer le fichier de configuration :

```bash
cp .env.example .env
```

Configurer les variables nécessaires dans `.env`, notamment les paramètres PostgreSQL, le secret JWT et les identifiants administrateur.

**Option Docker :**

```bash
docker compose up -d
```

Démarrer le serveur :

```bash
npm run dev
```

L'API est disponible à l'adresse :

`http://localhost:8080`

Au premier démarrage, le schéma de la base de données et les données initiales sont créés automatiquement : compte administrateur, profil, compétences, expériences, formations et projets.

### 5.3. Configurer et démarrer le Frontend

Ouvrir un deuxième terminal :

```bash
cd ~/Portfolio/portfolio-frontend
npm install
npm run dev
```

L'application est accessible à :

`http://localhost:5173`

Le frontend communique avec le backend via le proxy `/api` configuré dans Vite.

### 5.4. Build de production du Frontend

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient les fichiers générés pour la production.

## 6. Configuration des variables d'environnement

Les fichiers `.env.example` présents dans les dossiers Frontend et Backend décrivent les variables disponibles.

### Frontend

| Variable | Rôle |
|---|---|
| `VITE_API_URL` | URL de l'API lorsque le backend est hébergé sur un autre domaine. |

En développement, laisser cette variable vide pour utiliser le proxy Vite.

### Backend

| Variable | Rôle |
|---|---|
| `DB_HOST` | Adresse du serveur PostgreSQL |
| `DB_PORT` | Port PostgreSQL |
| `DB_NAME` | Nom de la base de données |
| `DB_USER` | Utilisateur PostgreSQL |
| `DB_PASSWORD` | Mot de passe PostgreSQL |
| `DATABASE_URL` | URL complète de connexion, alternative aux paramètres DB_* |
| `JWT_SECRET` | Secret de signature des tokens |
| `CORS_ALLOWED_ORIGINS` | Origines autorisées |
| `ADMIN_USERNAME` | Identifiant administrateur |
| `ADMIN_PASSWORD` | Mot de passe administrateur |
| `UPLOAD_DIR` | Répertoire des fichiers uploadés |
| `NODE_ENV` | Environnement d'exécution |

En production (`NODE_ENV=production`), un `JWT_SECRET` d'au moins 32 caractères et un mot de passe administrateur personnalisé sont exigés.

Pour un déploiement derrière un reverse proxy, configurer `TRUST_PROXY=true`. Pour une base de données managée nécessitant SSL, configurer `DB_SSL=true`.

**Important :** ne jamais publier le fichier `.env`, les mots de passe, les tokens ou les secrets dans un repository public.

## 7. API REST — Endpoints principaux

Base URL : `http://localhost:8080`

### Routes publiques

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | État de l'API et de la base |
| POST | `/api/auth/login` | Authentification administrateur |
| GET | `/api/profile` | Informations du profil |
| GET | `/api/skills` | Liste des compétences |
| GET | `/api/skills/:id` | Détail d'une compétence |
| GET | `/api/experiences` | Liste des expériences |
| GET | `/api/experiences/:id` | Détail d'une expérience |
| GET | `/api/educations` | Liste des formations |
| GET | `/api/educations/:id` | Détail d'une formation |
| GET | `/api/projects` | Liste des projets et images |
| GET | `/api/projects/:id` | Détail d'un projet |
| GET | `/api/projects/search` | Recherche paginée de projets |
| POST | `/api/messages` | Envoi d'un message de contact |
| GET | `/api/files/{images\|cv}/:filename` | Accès aux fichiers uploadés |

### Routes administrateur

Les routes administrateur nécessitent un token JWT dans l'en-tête :

`Authorization: Bearer <token>`

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Indicateurs du tableau de bord |
| PUT | `/api/admin/profile` | Modification du profil |
| POST | `/api/admin/profile/photo` | Upload de la photo |
| POST | `/api/admin/profile/cv` | Upload du CV PDF |
| POST / PUT / DELETE | `/api/admin/skills[/:id]` | Gestion des compétences |
| POST / PUT / DELETE | `/api/admin/experiences[/:id]` | Gestion des expériences |
| POST / PUT / DELETE | `/api/admin/educations[/:id]` | Gestion des formations |
| POST / PUT / DELETE | `/api/admin/projects[/:id]` | Gestion des projets |
| POST | `/api/admin/projects/:id/images` | Ajout d'une image |
| DELETE | `/api/admin/projects/:id/images/:imageId` | Suppression d'une image |
| GET | `/api/admin/messages` | Consultation des messages |
| GET / PATCH / DELETE | `/api/admin/messages/:id` | Gestion des messages |

Les erreurs de l'API utilisent une structure JSON uniforme contenant notamment `timestamp`, `status`, `error`, `message`, `path` et éventuellement `fieldErrors`.

## 8. Scripts disponibles

### Backend

| Commande | Description |
|---|---|
| `npm run dev` | Démarrage avec rechargement automatique |
| `npm start` | Démarrage en production |
| `npm run db:migrate` | Application du schéma |
| `npm run db:seed` | Insertion des données initiales |
| `npm test` | Tests unitaires |
| `npm run test:integration` | Tests d'intégration nécessitant PostgreSQL |

Pour les tests d'intégration, utiliser une base de données dédiée, par exemple :

```bash
DB_NAME=portfolio_test npm run test:integration
```

### Frontend

| Commande | Description |
|---|---|
| `npm run dev` | Démarrage du serveur de développement |
| `npm run build` | Génération du build de production |
| `npm run preview` | Prévisualisation du build |

## 9. Sécurité

Le backend intègre plusieurs mécanismes de sécurité :

- Mots de passe hachés avec bcrypt.
- Authentification JWT avec expiration.
- Vérification du compte administrateur à chaque requête protégée.
- Requêtes SQL paramétrées pour limiter les injections SQL.
- Protection des en-têtes HTTP avec Helmet.
- Configuration CORS restreinte.
- Limitation des tentatives de connexion et des envois de messages.
- Validation des fichiers uploadés (extension, type MIME et taille).
- Renommage des fichiers uploadés avec UUID.
- Suppression des fichiers orphelins.
- Gestion centralisée des erreurs.

## 10. Design et expérience utilisateur

L'identité visuelle s'inspire des paysages de rizières avec une palette naturelle :

- Papier : `#F5F6F4`
- Vert profond : `#17624A`
- Latérite : `#B8432F`
- Encre vert-noir.

L'interface propose :

- Design responsive.
- Thème clair et sombre.
- Animations au défilement.
- Navigation fluide.
- Composants réutilisables.
- Interface d'administration structurée.

## 11. Auteur

**RANDRIANTINA Benefitsy Andréo**

Développeur Web Full-Stack

GitHub : [@benefitsy](https://github.com/benefitsy)

Repository : [Portfolio](https://github.com/benefitsy/portfolio)

---

*Projet personnel de développement Web Full-Stack — React, Node.js, Express et PostgreSQL.*
