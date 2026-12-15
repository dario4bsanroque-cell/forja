# Código fuente de Forja Gym

La app que se publica es un solo archivo, `../index.html`. Se genera desde aquí:

- `base.html`: la app hasta la v28 (todo en un archivo).
- `modulos.txt`: los módulos que se añaden encima, en orden (`vari.js`, `mejoras20.js`, `revision.js`, `bloques.js`, `std.js`, `fase1.js`, `fase2.js`, `fase3.js`).
- `*.css`: estilos que se añaden al final.
- `build.py`: junta todo, aplica los cambios puntuales, quita las funciones repetidas (`dedupe.js`) y escribe `index.html`.
- `sw.tpl.js`: plantilla del service worker; la versión es un resumen del contenido de `index.html`.

## Compilar y probar

```sh
cd src
npm install
npx playwright install chromium
python3 build.py $(cat modulos.txt)      # crea src/index.html
sh pruebas/correr.sh                      # compila y pasa las pruebas en un iPhone 11 simulado
cp index.html ../index.html               # publicar
V=$(sha1sum ../index.html | cut -c1-10); sed "s/__VERSION__/$V/" sw.tpl.js > ../sw.js
```

GitHub Actions (`.github/workflows/pruebas.yml`) pasa las pruebas en cada push.
