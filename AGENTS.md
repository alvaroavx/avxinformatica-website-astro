# AGENTS.md

> Reglas comunes de la torre de control: `~/Code/AVX/AGENTS.md` (se aplican además de este archivo; ante conflicto manda la regla específica de este repo).

## Propósito

Sitio estático de presentación de AVX Informática construido con Astro. La evidencia vigente está reconstruida desde el repositorio el 2026-09-10.

## Antes de trabajar

Lee `README.md`, `docs/23-rediseno-2026-10.md` (estado vigente), `docs/README.md`, `docs/02-architecture.md`, `docs/16-conventions.md` y el documento específico del área. La documentación orienta; verifica el código antes de modificar comportamiento.

## Directorios clave

- `src/data/site.ts`: todo el copy del sitio; cambia textos aquí, no en componentes.
- `src/pages/`: rutas Astro: `index.astro` y `juegos/index.astro`.
- `src/components/`: composición visual reutilizable.
- `src/layouts/`: documento HTML común.
- `src/styles/`: CSS global.
- `src/assets/` y `public/`: recursos visuales.

## Reglas

- Mantén el proyecto como sitio estático salvo decisión explícita.
- No expongas contactos, tokens ni claves nuevos en el cliente.
- Conserva accesibilidad básica: texto alternativo, foco visible y contraste verificable.
- `public/vector-field/` (Alvaroids) y `public/beimings/` (Beimings) son copias de los juegos; sus fuentes son `~/Code/AVX/juegos/asteroids-web-game-avx` y `~/Code/AVX/juegos/lemmings-web-game-avx`. No los edites aquí: actualízalos con `scripts/sync-games.sh`, que copia el `src/` del último commit (HEAD) de cada repo.
- `/juegos/` (`src/pages/juegos/index.astro`) es el portal de juegos; su copy está en `juegos` de `src/data/site.ts`.
- No publiques precios, nombres de clientes BPO ni promesas de resultados (ver `~/Code/AVX/docs/historico/avx-docs-2026-10/02-negocio-y-web-corporativa.md`).
- Ejecuta `npm run build` desde la raíz del repo al cambiar el sitio y commitea `dist/`: DigitalOcean despliega desde ahí.
- Actualiza los documentos afectados por cambios funcionales o arquitectónicos.

## AVX Astro Standard 1.0

Leer [operación vigente](docs/ESTANDAR.md) antes de editar. Preservar el diseño y los cambios locales. Ejecutar npm run verify y revisar el diff. No desplegar sin autorización.
