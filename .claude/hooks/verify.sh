#!/usr/bin/env bash
# Stop hook — verificación final al terminar una tarea en Invora.
# Ejecuta el typecheck y avisa (no bloquea) si falla.
set -uo pipefail

cd "${CLAUDE_PROJECT_DIR:-.}"

if [ -d node_modules ]; then
  if ! npm run typecheck --silent >/dev/null 2>&1; then
    echo "⚠️  Invora: 'npm run typecheck' falla. Revisa los tipos antes de dar por hecho el cambio." >&2
  fi
fi

exit 0
