#!/usr/bin/env bash
# Publica los juegos en public/ desde el último commit (HEAD) de cada repo fuente.
# Usa HEAD, no el árbol de trabajo: nunca se publica trabajo sin commitear.
#   Alvaroids -> public/vector-field/  (ruta histórica, se conserva por enlaces existentes)
#   Beimings  -> public/beimings/
# Uso: scripts/sync-games.sh [ruta-a-GamesWeb]   (por defecto ~/Code/AVX/juegos)
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
games="${1:-$HOME/Code/AVX/juegos}"

sync() { # repo destino
  local repo="$games/$1" dest="$root/public/$2" tmp
  tmp="$(mktemp -d)"
  git -C "$repo" archive HEAD src | tar -x -C "$tmp"
  rm -f "$tmp/src/package-lock.json"
  rm -rf "$dest" && mv "$tmp/src" "$dest" && rm -rf "$tmp"
  echo "$2 <- $1 @ $(git -C "$repo" rev-parse --short HEAD)"
}

sync asteroids-web-game-avx vector-field
sync lemmings-web-game-avx beimings
