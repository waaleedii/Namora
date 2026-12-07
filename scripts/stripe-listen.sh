#!/usr/bin/env bash
# Forward Stripe CLI webhooks to local Edge Function (test mode only).
set -euo pipefail

TARGET="${1:-http://127.0.0.1:54321/functions/v1/webhook-stripe}"

if ! command -v stripe >/dev/null 2>&1; then
  echo "Install the Stripe CLI first: https://stripe.com/docs/stripe-cli"
  exit 1
fi

echo "Listening (test mode) → ${TARGET}"
echo "Also use: stripe listen --forward-connect-to ${TARGET}"
exec stripe listen --forward-to "${TARGET}" --forward-connect-to "${TARGET}"
