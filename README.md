# HUELLIA

**HUELLIA** es un dije localizador para mascotas: un único dispositivo tipo AirTag con acabado premium que cuelga del collar como una medalla, visible.

- **Cara frontal:** la foto de la mascota protegida bajo una cúpula de resina transparente.
- **Cara trasera:** un código QR grabado a láser que abre el perfil de la mascota en la app.
- **Talla única:** disco de 32 mm para todos — perros grandes y pequeños, y gatos.
- **PVP: 59 €** (envío aparte, según el país de destino).

## Cómo localiza (importante)

La localización es **por Bluetooth**, a través de la red **Apple Find My** o de **Google Find Hub** — se elige una de las dos redes al configurar el dispositivo, nunca ambas a la vez.

**No es GPS en tiempo real:** no hay seguimiento continuo ni historial de rutas desde el tracker. El dije permite ver la última ubicación conocida cuando pasa cerca de dispositivos de la red elegida, activar el modo perdido y, estando cerca, hacerlo sonar para encontrarlo.

La distancia y el recorrido de los paseos los mide el **GPS del móvil del dueño** al iniciar el paseo en la app, no el dije.

## Estructura del repositorio

Este repositorio contiene las dos piezas de software del proyecto:

### `landing/` — Página de venta

Página visual del producto con el precio final (59 €), las fotos del dije en perros de distintas tallas y en gatos, y un formulario de pedido que exige los datos del cliente (nombre, correo, teléfono, dirección, datos de la mascota y red Apple/Google) y la subida de la foto de la mascota. Cada pedido queda guardado con su número y su total. No se cobra nada por adelantado desde la página.

### `app/` — App del QR

La aplicación a la que lleva el QR grabado en el dije:

- **Perfil público** (lo que ve quien escanea el QR): nombre y foto de la mascota, teléfono de contacto y mensaje de mascota perdida («¿Me has encontrado?»), con aviso de alergias.
- **Panel privado del dueño:** salud (vacunas, veterinario, alergias), alimentación, vitalidad, álbum de fotos, paseos medidos con el GPS del móvil y acceso a la localización en Find My o Find Hub según la red elegida.

La app empieza vacía: el primer paso es crear el perfil de la mascota.

## Tecnología

Ambas piezas son aplicaciones TypeScript con la misma estructura:

- `client/` — cliente React (`client/src`, `client/index.html`, `client/build.mjs`).
- `server/` — acciones del servidor y esquema de datos (`server/src`).
- `drizzle/` — migraciones SQL de la base de datos.
- `package.json`, `space.json`, `DATA-PLAN.md`, `icon.webp` — configuración y plan de datos de cada pieza.

## Estado

Código fuente preparado para el repositorio `huellia`. No incluye `node_modules`, ni la base de datos local (`app.db`), ni los archivos compilados (`dist`): todo eso se regenera al instalar y compilar cada proyecto.
