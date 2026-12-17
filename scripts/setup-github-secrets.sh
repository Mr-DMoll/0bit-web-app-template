#!/usr/bin/env bash
# Sets the deploy settings used by .github/workflows/pipeline.yml on the
# 'production' environment of the GitHub repo. Values come from your shell
# environment, never from a committed file. Needs the GitHub CLI (gh).
#
# Usage: bash scripts/setup-github-secrets.sh [OWNER/REPO]
#
# Secrets:   NEON_DIRECT_URL  RAILWAY_TOKEN
#            SUPER_ADMIN_EMAIL  SUPER_ADMIN_USERNAME  SUPER_ADMIN_PASSWORD  (first deploy seed; optional)
# Variables: RAILWAY_API_SERVICE  RAILWAY_WEB_SERVICE  WEB_URL
#
# App settings (Google keys, AUTH_SECRET, DATABASE_URL pooled, ...) are set on
# the Railway services, not here (SETUP.md Part B).
set -euo pipefail

command -v gh >/dev/null || { echo "GitHub CLI (gh) not found: https://cli.github.com"; exit 1; }
REPO="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"

for name in NEON_DIRECT_URL RAILWAY_TOKEN SUPER_ADMIN_EMAIL SUPER_ADMIN_USERNAME SUPER_ADMIN_PASSWORD; do
  value="${!name:-}"
  [ -z "$value" ] && { echo "skip  secret   $name (not set in this shell)"; continue; }
  printf '%s' "$value" | gh secret set "$name" --repo "$REPO" --env production
  echo "set   secret   $name"
done
for name in RAILWAY_API_SERVICE RAILWAY_WEB_SERVICE WEB_URL; do
  value="${!name:-}"
  [ -z "$value" ] && { echo "skip  variable $name (not set in this shell)"; continue; }
  gh variable set "$name" --repo "$REPO" --env production --body "$value"
  echo "set   variable $name"
done
echo "Done: 'production' environment of $REPO."
