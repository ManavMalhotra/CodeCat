#!/usr/bin/env bash
# Build the JARs here, upload them, restart the backend. Run from Git Bash: ./deploy/deploy.sh
set -euo pipefail
HOST=${DEPLOY_HOST:-root@212.38.94.122}
KEY=${DEPLOY_KEY:-$HOME/.ssh/skillnest_vps}
cd "$(dirname "$0")"
SERVICES="api-gateway user-service course-service enrollment-service class-service admin-service"

echo "1/3 Building JARs"
mkdir -p jars
printf '%s\n' $SERVICES | xargs -P 3 -I{} sh -c \
  'cd ../backend/{} && ./mvnw -q -B clean package -DskipTests && cp target/skillnest-{}-*.jar ../../deploy/jars/{}.jar'

echo "2/3 Uploading"
tar cf - Dockerfile docker-compose.yml Caddyfile jars | ssh -i "$KEY" "$HOST" 'tar xf - --no-same-owner -C /opt/skillnest'

echo "3/3 Restarting"
ssh -i "$KEY" "$HOST" 'cd /opt/skillnest && test -f .env && docker compose up -d --build --remove-orphans && docker image prune -f && docker compose ps'
