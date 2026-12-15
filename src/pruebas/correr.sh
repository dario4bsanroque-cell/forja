#!/bin/sh
# Compila, monta una copia local (sin nube) y pasa las pruebas en un iPhone 11 simulado.
set -e
cd "$(dirname "$0")/.."
python3 build.py $(cat modulos.txt)
cmp -s index.html ../index.html || { echo "AVISO: ../index.html no coincide con lo compilado desde src/"; }
SITE=$(mktemp -d)
cp index.html "$SITE/"; cp ../supabase.js ../manifest.json ../icon-192.png "$SITE/" 2>/dev/null || true
ln -s "$(cd .. && pwd)/ej" "$SITE/ej"; ln -s "$(cd .. && pwd)/fonts" "$SITE/fonts"
echo 'window.FORJA_CONFIG=null;' > "$SITE/config.js"
python3 -m http.server 8099 --directory "$SITE" >/dev/null 2>&1 &
SRV=$!; trap 'kill $SRV' EXIT; sleep 1
FALLO=0
for t in pruebas/t*.js; do
  echo "== $t"; OUT=$(node "$t" 2>&1) || FALLO=1; echo "$OUT" | tail -8
  echo "$OUT" | grep -q "PAGEERROR" && FALLO=1
done
exit $FALLO
