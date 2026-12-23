#!/usr/bin/env bash
# In ra EC2 user data cho máy Piston riêng (Amazon Linux 2023), nhúng sẵn compose và script cài runtime ở thư mục này.
set -euo pipefail
cd "$(dirname "$0")"

embed() {
  printf "cat > /opt/piston/%s <<'PISTON_EOF'\n" "$1"
  tr -d '\r' <"$1"
  printf 'PISTON_EOF\n'
}

tr -d '\r' <<'EOF'
#!/bin/bash
set -euxo pipefail

dnf install -y docker
systemctl enable --now docker

COMPOSE_VERSION=v5.7.0
mkdir -p /usr/local/lib/docker/cli-plugins /opt/piston
curl -fsSL "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/docker-compose-linux-x86_64" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

EOF
embed docker-compose.yml
embed install-runtimes.sh
tr -d '\r' <<'EOF'

TOKEN=$(curl -fsS -X PUT http://169.254.169.254/latest/api/token -H 'X-aws-ec2-metadata-token-ttl-seconds: 300')
PISTON_BIND=$(curl -fsS -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/local-ipv4)
# compose đọc .env cùng thư mục.
echo "PISTON_BIND=$PISTON_BIND" > /opt/piston/.env

cd /opt/piston
docker compose up -d
export PISTON_URL="http://$PISTON_BIND:2000"
until curl -fsS "$PISTON_URL/api/v2/runtimes"; do sleep 2; done
bash install-runtimes.sh
EOF
