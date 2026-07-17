# PWA — instalá MisterMaster-Tab en tu iPhone

## Archivos de esta entrega

| Archivo | Qué es |
|---|---|
| `public/manifest.json` | Nuevo — define nombre, colores e íconos de la app instalada |
| `public/icons/icon-192.png` | Nuevo — ícono pequeño (a partir de tu logo) |
| `public/icons/icon-512.png` | Nuevo — ícono grande |
| `public/icons/icon-maskable-512.png` | Nuevo — versión con margen de seguridad para Android |
| `public/apple-touch-icon.png` | Nuevo — ícono específico para iOS |
| `app/layout.tsx` | **REEMPLAZA** tu layout raíz actual — agrega la metadata de PWA |
| `components/Hilo.tsx` | **REEMPLAZA** tu Hilo.tsx actual — botón griseado tras generar |

## Importante sobre `app/layout.tsx`

Este archivo seguramente ya existe en tu proyecto (Next.js lo crea automáticamente
al hacer `create-next-app`). Si tu versión actual tiene algo más adentro del
`<body>` (por ejemplo, un Provider global), avisame antes de pisarlo — esta
versión asume que no tenés nada ahí todavía, fuera de lo que ya vive dentro
de `app/dashboard/layout.tsx`.

## Pasos

1. Copiá los 4 archivos nuevos a sus rutas dentro de `public/`.
2. Reemplazá `app/layout.tsx`.
3. Reemplazá `components/Hilo.tsx`.
4. Hacé el deploy a Vercel (o probá en local con `npm run dev`, aunque
   instalar como PWA solo funciona sobre HTTPS — en local con `http://`
   Safari no te va a dejar agregarla a la pantalla de inicio).

## Cómo instalarla en tu iPhone

1. Abrí Safari (tiene que ser Safari, no Chrome — en iOS solo Safari
   puede instalar PWAs).
2. Entrá a tu URL de producción (ej: `https://mistermaster-tab.vercel.app/login`).
3. Tocá el botón de compartir (el cuadrado con la flecha hacia arriba).
4. Deslizá hacia abajo y tocá "Agregar a pantalla de inicio".
5. Confirmá el nombre (aparece "MisterMaster") y tocá "Agregar".

Ahora tenés un ícono en tu pantalla de inicio. Al tocarlo, abre en pantalla
completa, sin la barra de direcciones de Safari, con tu paleta violeta/negro
como color de fondo mientras carga.

## Qué SÍ funciona en esta versión

- Ícono propio en la pantalla de inicio
- Pantalla completa, sin chrome de Safari
- Colores de marca en la barra de estado y mientras carga
- Toda la funcionalidad web normal: login, los 6 módulos, El Hilo, Centro de Control, Calendario, temas

## Qué NO incluye esta versión (limitaciones honestas de PWA en iOS)

- **Sin notificaciones push** en iOS por debajo de la versión 16.4. A partir
  de 16.4 técnicamente es posible, pero requiere bastante código adicional
  (Web Push API + Service Worker) — no está armado en esta entrega.
- **Sin funcionamiento offline.** Si no hay internet, la app no carga. Esto
  requeriría un Service Worker con cacheo de assets, que es un paso más
  adelante si te interesa.
- **El usuario tiene que instalarla manualmente** la primera vez (no hay
  forma de "instalar automáticamente" desde el navegador en iOS).

Si en algún momento querés cualquiera de esas dos cosas (notificaciones u
offline), avisame y lo armamos como una entrega aparte — son piezas
independientes del resto de la app.

## Sobre el botón de El Hilo

`components/Hilo.tsx` ahora tiene tres estados visuales: sin generar (botón
violeta activo), generando (spinner), y ya generado (texto + un botón
chico y gris de "Regenerar" que comunica visualmente que no hace falta
tocarlo de nuevo, aunque sigue funcionando si querés forzar una nueva
versión del brief).
