#!/usr/bin/env bash
# Run on the server after garazhe.ir DNS points to this host.
set -euo pipefail

DOMAIN=garazhe.ir
EDGE_DIR="${HOME}/edge"
APP_DIR="${HOME}/garazhe"
CERT_EMAIL="${CERT_EMAIL:-admin@${DOMAIN}}"

echo "==> Checking DNS for ${DOMAIN}"
resolved="$(getent ahostsv4 "${DOMAIN}" | awk '{print $1; exit}')"
server_ip="$(curl -4 -sS --max-time 5 ifconfig.me || true)"
if [[ -z "${resolved}" ]]; then
  echo "DNS for ${DOMAIN} does not resolve yet. Set nameservers + A record first."
  exit 1
fi
echo "    ${DOMAIN} -> ${resolved} (server public IP: ${server_ip:-unknown})"

echo "==> Requesting Let's Encrypt certificate"
docker compose -f "${EDGE_DIR}/docker-compose.yml" run --rm --entrypoint certbot certbot certonly \
  --webroot -w /var/www/certbot \
  -d "${DOMAIN}" -d "www.${DOMAIN}" \
  --email "${CERT_EMAIL}" \
  --agree-tos --non-interactive --keep-until-expiring

echo "==> Enabling HTTPS nginx config"
cp "${APP_DIR}/deploy/nginx/garazhe.tls.conf" "${EDGE_DIR}/nginx/conf.d/garazhe.tls.conf"

# Switch HTTP block to redirect after cert exists
cat > "${EDGE_DIR}/nginx/conf.d/garazhe.conf" <<'EOF'
# garazhe.ir — HTTP. Serves the ACME challenge and otherwise redirects.

upstream garazhe_web {
    server garazhe-web:3000 max_fails=3 fail_timeout=30s;
    keepalive 16;
}

server {
    listen 80;
    listen [::]:80;
    server_name garazhe.ir www.garazhe.ir;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/certbot;
        default_type "text/plain";
    }

    location / {
        return 301 https://garazhe.ir$request_uri;
    }
}
EOF

docker compose -f "${EDGE_DIR}/docker-compose.yml" exec -T nginx nginx -t
docker compose -f "${EDGE_DIR}/docker-compose.yml" exec -T nginx nginx -s reload
echo "==> HTTPS enabled for https://${DOMAIN}"
