# ECR · Reels con Remotion

Proyecto de edición de videos verticales desarrollado con React, TypeScript y Remotion.

## Composiciones

| ID | Resolución | Duración |
| --- | --- | --- |
| ReelPasado | 1080 × 1920, 30 fps | 48 s |
| ReelFelicidad | 1080 × 1920, 30 fps | 45 s |

## Requisitos

- Node.js 22 o superior
- pnpm 11

## Uso

```bash
pnpm install
pnpm studio
```

En Remotion Studio, selecciona una composición para previsualizarla.

## Exportación

```bash
pnpm exec remotion render src/index.ts ReelPasado out/reel-pasado.mp4
pnpm exec remotion render src/index.ts ReelFelicidad out/reel-felicidad.mp4
```

## Estructura

- `src/` contiene las composiciones y su registro.
- `public/assets/` contiene imágenes y clips utilizados.
- `public/audio/` contiene narraciones y efectos.
- `scripts/` contiene utilidades de generación de audio.

Los recursos multimedia se incluyen para reproducir las composiciones. Verifica los derechos de uso de los recursos antes de redistribuirlos.
