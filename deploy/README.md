# Backend deployment

Browser -> Vercel (frontend) -> https://API_DOMAIN -> Caddy (HTTPS) -> api-gateway -> five services -> Firestore

Only Caddy is reachable from the internet. The services talk to each other on Docker's private network.

## First time
1. Add `~/.ssh/skillnest_vps.pub` to the VPS (Hostinger panel -> SSH key -> Manage).
2. `ssh -i ~/.ssh/skillnest_vps root@212.38.94.122 'bash -s' < deploy/setup-server.sh`
3. Copy `.env.example` to `/opt/skillnest/.env` on the server, fill it in, `chmod 600` it.
4. `./deploy/deploy.sh`
5. In Vercel set `NEXT_PUBLIC_API_URL=https://API_DOMAIN` and redeploy.

## Every backend change
`./deploy/deploy.sh`

## On the server (`cd /opt/skillnest`)
- Status: `docker compose ps`
- Logs: `docker compose logs -f --tail=100 user-service`
- Restart one service: `docker compose restart user-service`
- Memory use: `docker stats --no-stream`
- After editing `.env`: `docker compose up -d`

## Good to know
- The JARs contain `firebase.json`, so treat them as secrets and never publish the images.
- To use another domain, point its A record at the VPS, change `API_DOMAIN`, run `docker compose up -d`, then update Vercel.
