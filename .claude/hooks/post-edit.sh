#!/usr/bin/env bash
# PostToolUse hook — se ejecuta tras editar/escribir archivos en Invora.
# Recuerda las reglas del proyecto cuando se tocan archivos sensibles.
set -euo pipefail

# El JSON del evento llega por stdin; extraemos la ruta editada si hay jq.
payload="$(cat 2>/dev/null || true)"
file=""
if command -v jq >/dev/null 2>&1; then
  file="$(printf '%s' "$payload" | jq -r '.tool_input.file_path // empty' 2>/dev/null || true)"
fi

# Aviso de dominio: dinero siempre en céntimos.
case "$file" in
  *utils/*.ts|*stores/*.ts|*components/*.vue)
    echo "🔎 Invora: recuerda — dinero en céntimos, lógica en utils/, y gate freemium con license.isPro." >&2
    ;;
esac

exit 0
