# Portfolio — frontend (React + Vite)

Site public et espace d'administration du portfolio de **RANDRIANTINA Benefitsy Andréo**.
Il consomme l'API Express/PostgreSQL du dossier `portfolio-backend`.

**Stack :** React 18 · Vite · React Router · Axios · React Icons · Bootstrap 5 (grille). Polices hébergées (Bricolage Grotesque, IBM Plex).

## Démarrage

Prérequis : Node.js ≥ 20.19. Le backend doit tourner sur `http://localhost:8080`.

```bash
npm install
npm run dev        # http://localhost:5173  (proxy /api → http://localhost:8080)
npm run build      # production → dist/
npm run preview    # test local du build
```

## Configuration

| Variable | Rôle |
|---|---|
| `VITE_API_URL` | URL de l'API **si elle est sur un autre domaine** (ex. `https://api.mon-site.mg/api`). Laisser vide en développement. Les images/CV renvoyés par l'API sont automatiquement préfixés. |

Penser à ajouter l'origine du site dans `CORS_ALLOWED_ORIGINS` côté backend.

## Pages

**Public** : Accueil (hero, technologies, projets récents) · À propos · Compétences · Expériences · Formations · Réalisations (recherche + filtre par technologie) · Contact (formulaire enregistré en base).
**Admin** (`/admin`, JWT) : tableau de bord, profil (infos, photo, CV PDF), compétences, expériences, formations, réalisations (images multiples), messages (lu / non lu, suppression).

Tout le contenu vient de l'API : ce qui est ajouté dans l'admin apparaît sur le site au prochain chargement.

## Structure

```
src/
├── components/
│   ├── layout/    Navbar, Footer, Layout (fournit le profil au site public)
│   ├── common/    Button, PageHeader, Loader, StateMessage, Ledger, ProjectCard
│   └── admin/     AdminLayout, Sidebar, Modal, FormField, ConfirmDialog…
├── pages/         une page par route ; pages/admin/ pour l'espace admin
├── context/       AuthContext (JWT), ProfileContext (profil partagé), ToastContext
├── hooks/         useFetch, useReveal (animations au scroll), useTheme (clair/sombre)
├── services/      un module Axios par ressource (api.js : intercepteurs JWT / 401)
├── styles/        tokens.css (design tokens clair/sombre), global.css, admin-common.css
├── utils/         name.js, date.js
└── config.js      API_URL, assetUrl()
```

## Design

Palette « rizière » : papier `#F5F6F4`, encre vert-noir, vert profond `#17624A` en accent, latérite `#B8432F` en touche unique. Thème sombre disponible (bouton dans la navigation, préférence mémorisée). Tous les réglages visuels sont dans `src/styles/tokens.css`.

### Animations au scroll (`useReveal`)

```jsx
const ref = useReveal()
return <div ref={ref}> … <li data-reveal="up">…</li> … </div>
```
Variantes : `up`, `down`, `left`, `right`, `scale`, `fade`. L'étalement entre éléments frères est automatique. Le hook observe aussi les éléments ajoutés plus tard (données chargées par l'API) ; **l'élément qui porte `ref` doit toujours être rendu**, même pendant le chargement.

## Accès administrateur

`/admin/login` — identifiants définis par `ADMIN_USERNAME` / `ADMIN_PASSWORD` dans le backend (par défaut `admin` / `ChangeMe123!` en développement : à changer).
