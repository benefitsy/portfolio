# Portfolio — backend (Node.js + Express + PostgreSQL)

API REST du portfolio de **RANDRIANTINA Benefitsy Andréo**. Elle remplace l'ancien backend Spring Boot en conservant **le même contrat d'API** : le frontend fonctionne sans modification des appels.

**Stack :** Node.js ≥ 18.17 · Express 4 · PostgreSQL (`pg`) · JWT (`jsonwebtoken`) · bcrypt (`bcryptjs`) · Multer (uploads) · Helmet · CORS · rate limiting.

## Démarrage rapide

```bash
# 1. PostgreSQL (au choix : Docker, ou une installation locale + `createdb portfolio_db`)
docker compose up -d

# 2. Configuration
cp .env.example .env          # puis adapter (au minimum le mot de passe admin)

# 3. Lancement — le schéma et les données initiales sont créés automatiquement
npm install
npm run dev                   # http://localhost:8080
```

Au premier démarrage : tables créées, **compte admin** (`ADMIN_USERNAME`/`ADMIN_PASSWORD`) et contenu du CV insérés (profil, 15 compétences, expérience, 4 formations, 4 projets). Tout est modifiable ensuite depuis l'admin.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur avec rechargement automatique |
| `npm start` | serveur de production |
| `npm run db:migrate` / `db:seed` | appliquer le schéma / insérer les données initiales (idempotents) |
| `npm test` | tests unitaires (sans base de données) |
| `npm run test:integration` | tests d'intégration de l'API complète — **nécessite PostgreSQL** ; utiliser une base dédiée : `DB_NAME=portfolio_test npm run test:integration` |

## Variables d'environnement

Voir `.env.example`. Essentielles : `DB_*` (ou `DATABASE_URL`), `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `ADMIN_*`, `UPLOAD_DIR`.

**En production (`NODE_ENV=production`)** : `JWT_SECRET` (≥ 32 caractères) et un `ADMIN_PASSWORD` personnalisé sont exigés, sinon le démarrage est refusé. Mettre `TRUST_PROXY=true` derrière un reverse proxy, et `DB_SSL=true` pour une base managée.

## Endpoints

Erreurs : JSON uniforme `{ timestamp, status, error, message, path, fieldErrors? }`.

### Public
| Méthode | URL | Description |
|---|---|---|
| GET | `/api/health` | état de l'API et de la base |
| POST | `/api/auth/login` | `{username,password}` → `{token, tokenType, expiresInMs, username, email, fullName}` |
| GET | `/api/profile` | profil |
| GET | `/api/skills`, `/api/skills/:id` | compétences |
| GET | `/api/experiences`, `/api/experiences/:id` | expériences (plus récente d'abord) |
| GET | `/api/educations`, `/api/educations/:id` | formations (plus récente d'abord) |
| GET | `/api/projects`, `/api/projects/:id` | projets avec `images: [{id,imageUrl,displayOrder}]` |
| GET | `/api/projects/search?keyword=&page=&size=` | recherche paginée |
| POST | `/api/messages` | formulaire de contact (8 envois/heure/IP) |
| GET | `/api/files/{images\|cv}/<fichier>` | fichiers uploadés |

### Admin (`Authorization: Bearer <token>`)
| Méthode | URL | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | compteurs |
| PUT | `/api/admin/profile` | modifier le profil |
| POST | `/api/admin/profile/photo` · `/cv` | upload (multipart, champ `file`) — photo JPG/PNG/WEBP/GIF, CV PDF |
| POST · PUT · DELETE | `/api/admin/skills[/:id]` | compétences |
| POST · PUT · DELETE | `/api/admin/experiences[/:id]` | expériences |
| POST · PUT · DELETE | `/api/admin/educations[/:id]` | formations |
| POST · PUT · DELETE | `/api/admin/projects[/:id]` | projets |
| POST | `/api/admin/projects/:id/images` | ajouter une image |
| DELETE | `/api/admin/projects/:id/images/:imageId` | supprimer une image |
| GET | `/api/admin/messages?lu=&page=&size=` | messages paginés |
| GET · PATCH · DELETE | `/api/admin/messages/:id` · `/:id/read` | lire, marquer lu, supprimer |

## Structure

```
src/
├── server.js            démarrage, migration/seed, arrêt propre
├── app.js               Express : sécurité, CORS, limites, fichiers, routes, erreurs
├── config/              env.js (validation), db.js (pool pg)
├── db/                  schema.sql, migrate.js, seed.js, seedData.js
├── middleware/          auth (JWT), upload (multer), errorHandler
├── modules/             une ressource = un fichier (routes + validation + SQL)
├── routes/index.js      assemblage public / admin
└── utils/               validate, pagination, csv, files, httpError…
test/                    unit/ et integration/
```

## Sécurité

Mots de passe hachés (bcrypt, coût 12) · JWT HS256 avec expiration, compte admin revérifié à chaque requête · temps de réponse constant au login (pas d'énumération d'utilisateurs) et limitation à 10 échecs / 15 min · requêtes SQL paramétrées · liens (`githubUrl`…) limités à `http(s)://` · uploads filtrés par extension **et** type MIME, renommés en UUID, taille limitée, fichiers orphelins supprimés · en-têtes Helmet · CORS restreint.
