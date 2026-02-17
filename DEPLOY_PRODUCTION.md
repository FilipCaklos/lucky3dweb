# Lucky3D Production Deployment (Droplet + Docker + Caddy)

## 1) Server prerequisites

Run once on Ubuntu Droplet:

```bash
apt update && apt upgrade -y
apt install -y git curl ufw
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw --force enable
```

Docker must be installed and running.

## 2) Pull project

```bash
mkdir -p /srv/lucky3d
cd /srv/lucky3d
git clone https://github.com/FilipCaklos/lucky3dweb.git .
```

## 3) Environment config

```bash
cp .env.example .env
nano .env
```

Set at minimum:

- DATABASE_URL (DigitalOcean Managed PostgreSQL)
- NEXTAUTH_URL (https://your-domain.com)
- NEXTAUTH_SECRET (generate with: `openssl rand -base64 48`)
- AZURE_STORAGE_CONNECTION_STRING
- AZURE_STORAGE_ACCOUNT_NAME
- AZURE_STORAGE_CONTAINER_NAME

## 4) Caddy domain config

```bash
cp Caddyfile.example Caddyfile
nano Caddyfile
```

Replace `your-domain.com` with your real domain.

## 5) Start production stack

```bash
docker compose up -d --build
```

## 6) Run DB migrations

```bash
docker compose exec app npm run prisma:migrate
```

## 7) Verification

```bash
docker compose ps
docker compose logs -f app
docker compose logs -f caddy
```

Open your domain in browser and test:

- register / login
- upload .stl/.obj/.glb/.gltf
- open 3D viewer detail page

## 8) Update deployment

```bash
cd /srv/lucky3d/lucky3dweb

# if pull is blocked by untracked docker-compose.yml
mv docker-compose.yml docker-compose.local.bak

git pull origin main
docker compose up -d --build
docker compose exec app npm run prisma:migrate
```

If `docker-compose.local.bak` had custom server-only changes, compare and re-apply them:

```bash
diff -u docker-compose.local.bak docker-compose.yml
```

## 9) Rollback

```bash
cd /srv/lucky3d
git log --oneline
git checkout <previous_commit>
docker compose up -d --build
docker compose exec app npm run prisma:migrate
```

## 10) Recommended hardening

- Create non-root deploy user with SSH key auth only
- Disable password login in SSH config
- Enable automatic security updates
- Enable DigitalOcean DB backups
- Rotate NEXTAUTH_SECRET and Azure keys periodically
