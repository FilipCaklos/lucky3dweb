## Lucky3D

Production-ready website for 3D printing models with:

- Account registration and secure login
- Protected dashboard for model uploads
- In-browser 3D model viewer for `.stl`, `.obj`, `.glb`, `.gltf`
- Azure Blob Storage integration for uploaded files
- DigitalOcean-ready Docker deployment

## Stack

- Next.js (App Router, TypeScript)
- NextAuth (credentials auth)
- Prisma ORM + PostgreSQL
- React Three Fiber + Three.js loaders
- Azure Blob Storage (`@azure/storage-blob`)

## Environment Variables

Use `.env.example` and set:

- `DATABASE_URL` (DigitalOcean Managed PostgreSQL recommended)
- `NEXTAUTH_URL` (your public domain)
- `NEXTAUTH_SECRET` (long random secret)
- `AZURE_STORAGE_CONNECTION_STRING`
- `AZURE_STORAGE_ACCOUNT_NAME`
- `AZURE_STORAGE_CONTAINER_NAME`

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
copy .env.example .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Run dev server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deploy to DigitalOcean App Platform

### Option A: Use included app spec

1. Update `.do/app.yaml` with your GitHub repo and real values.
2. In DigitalOcean App Platform, create app from spec (`.do/app.yaml`).
3. Set all `SECRET` env values in DO UI.

### Option B: Create app manually from Dockerfile

1. Point DigitalOcean to this repo.
2. Select Dockerfile build.
3. Set runtime port to `8080`.
4. Set required environment variables.

## Deploy on Droplet (recommended for full control)

Production stack files are included:

- `docker-compose.yml`
- `Caddyfile.example`
- `DEPLOY_PRODUCTION.md`

Use `DEPLOY_PRODUCTION.md` for full step-by-step setup and updates.

## Database Migrations (Production)

Run this during release/deploy phase:

```bash
npm run prisma:migrate
```

## Azure Blob Storage Notes

- Container should allow blob read access (or use SAS URLs if private).
- Uploaded models are stored in Azure and their HTTPS URL is saved in DB.
- If Azure env vars are missing, app falls back to local `/public/uploads` (dev-only behavior).

## Docker

Build and run locally:

```bash
docker build -t lucky3d .
docker run -p 8080:8080 --env-file .env lucky3d
```

## Scripts

- `npm run dev` – start dev server
- `npm run build` – production build
- `npm run start` – run production server
- `npm run prisma:generate` – generate Prisma client
- `npm run prisma:push` – push schema (development only)
- `npm run prisma:migrate` – apply production migrations
