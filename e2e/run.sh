#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
[ -f build/manifest.webapp ] || yarn build
export COMPOSE_PROJECT_NAME="notes-e2e-$$"
export COMPOSE_FILE=e2e/compose.yml

trap 'docker compose down --volumes' EXIT
docker compose up -d --wait --wait-timeout 120

stack() {
  docker compose exec -T stack cozy-stack "$@"
}

for user in alice bob charlie; do
  domain="$user.localhost:18084"
  stack instances add "$domain" --email "$user@notes.example.test" \
    --public-name "$user" --passphrase cozy --locale en
  stack apps install notes file:///app/notes --domain "$domain"
  stack features flags --domain "$domain" \
    '{"drive.shared-drive.enabled":true,"drive.federated-shared-folder.enabled":true}'
done

yarn playwright test --config e2e/playwright.config.js "$@"
