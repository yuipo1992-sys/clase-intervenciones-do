#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Falta instalar Node.js: https://nodejs.org (version LTS)"; read; exit 1; }
[ -d node_modules ] || npm install
echo "Para los celulares usa la direccion Network que aparece abajo. Misma red Wi-Fi."
npm run dev
