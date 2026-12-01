# Data Plan

## Context provenance
- `Vamos a crear una landing page donde el cliente pueda ver el producto, con el precio final. Muy visual con todas las imágenes, la foto. No solo del Cane Corso, sino otros perros de diferentes tallas y gatos. Una landing page muy visual donde el cliente pueda hacer su pedido, y que lo obligue a poner sus datos.` (verbatim build request: landing muy visual, precio final visible, galería multi-raza/talla + gatos, formulario de pedido con datos obligatorios)
- Producto definido por Abel en su memoria de proyecto (sesiones 30-11/01-12-2026): dije localizador V2 — tracker redondo Ø32 mm dual Apple Find My / Google Find Hub (una sola red a la vez, se elige al configurar), foto de la mascota como pegatina con cúpula de resina transparente encima (protege de agua/UV/arañazos), QR grabado a láser en la cara trasera (perfil, álbum y dirección), montura colgante tipo dije de marco metálico abierto plateado (referencia Arc Pulse, ambas caras visibles), caja premium con interior de terciopelo negro y tarjeta de activación. PVP fijado por Abel: **49 €**. Envío APARTE según país de destino (decisión expresa de Abel 01-12-2026) — la landing lo declara así, sin inventar tarifas.
- Honestidad técnica: es localización Bluetooth vía redes Find My / Find Hub, NO GPS en tiempo real; la landing lo dice tal cual, sin prometer GPS.
- Flujo de pedido de Abel: el cliente compra, sube la foto de su mascota y se crea su perfil con QR único → el formulario exige la foto además de los datos de contacto/envío.

## Tested sources
### Generación de imágenes del producto (media.generate_image, build-time)
**Used by**: assets estáticos en `client/src/assets/`, importados por el cliente
**Test command**: generación directa en fase Build con prompts basados en las especificaciones reales del producto (Ø32 mm, marco plateado abierto, foto bajo cúpula de resina, QR grabado detrás, caja de terciopelo negro)
**Sample output**: se verifica cada imagen con `muse.read` antes de aceptarla; se descarta cualquiera con texto incrustado, marcas de agua o que contradiga las especificaciones
**Processing**: el producto es un diseño propio y personalizado de Abel (prototipo sin fotos comerciales reales); se ilustra desde sus especificaciones concretas nombrando sus componentes reales. Ranuras: (1) hero — Cane Corso negro de ojos claros con el dije; (2) detalle frontal — foto bajo cúpula de resina en marco plateado; (3) detalle trasero — QR grabado a láser; (4) packaging — caja premium de terciopelo negro con tarjeta; (5) perro pequeño (chihuahua) con el dije; (6) perro mediano con el dije; (7) gato con el dije.

### Búsqueda de fotos reales (image-search CLI) — RECHAZADA
**Test command**: `/opt/hatch/bin/image-search "black Cane Corso dog portrait" --max-results 4` (+ consultas equivalentes de chihuahua con collar y gato con collar)
**Sample output**: resultados de Shutterstock con marca de agua, miniaturas CDN de Facebook con tokens que caducan y fotos genéricas sin el producto
**Processing**: ninguna foto de stock muestra el dije de Abel; usarlas fingiría que el producto es otro. Se generan renders del producto propio en su lugar.

## Corrección 01-12-2026 (petición de Abel)
- Abel señaló que el dije de las imágenes NO era el que se compra para la montura Arc y que se veía demasiado grande frente a un chihuahua/yorkshire miniatura. Corrección aplicada:
  - **Diseño**: la montura real es la cuna abierta de aluminio tipo Arc (agarra el disco solo por el borde; ambas caras y el canto visibles; cuelga de anilla). Las imágenes anteriores mostraban un medallón cerrado tipo relicario — incorrecto.
  - **Tamaño**: el disco es Ø 32 mm, el tamaño de un AirTag (31,9 mm de diámetro). Las imágenes anteriores lo mostraban sobredimensionado (~55 mm aparentes).
  - **Imágenes regeneradas** con ese diseño y esa escala (sujeto entre dos dedos en los detalles; medalla pequeña y proporcionada en el chihuahua): `hero-corso.webp`, `dije-frontal.webp`, `dije-qr.webp`, `perro-pequeno.webp`.
  - **Completado en la pasada siguiente (01-12-2026)**: `perro-mediano.webp`, `gato.webp` y `packaging.webp` regeneradas con la misma cuna abierta Arc y la misma escala Ø 32 mm (beagle con dije moneda proporcionado, gato British Shorthair con dije pequeño y ligero, caja de terciopelo con el dije pequeño junto a la tarjeta negra sin texto). Verificadas visualmente una a una: las 7 imágenes de la landing muestran ahora el mismo dije Arc, pequeño de verdad.
  - Textos actualizados: la landing declara ahora «32 mm, el tamaño de un AirTag (31,9 mm)» y describe la montura como cuna abierta de aluminio.
- Nota de precio: el PVP vigente es **59 €** (subida decidida por Abel tras la redacción inicial de este plan, que aún citaba 49 € en el contexto).

## Corrección 2 — 01-12-2026 (petición expresa de Abel: «los dijes no tienen nada que ver con los de Arc»)
- Problema detectado al revisar las 7 imágenes una a una: cada una mostraba una montura DISTINTA (bisel cerrado tipo relicario en el frontal, jaula de alambre en el QR, engaste de garras en el beagle, semiarcos en chihuahua/gato, forma orbital en el hero). Ninguna era la cuna Arc ni coincidían entre sí.
- Solución aplicada: se generó primero el detalle frontal con la descripción exacta y cerrada de la montura Arc Pulse (cuna abierta de aluminio plateado: brazos curvos que sujetan el disco de 32 mm SOLO por el borde, con ranuras abiertas que dejan ver el canto, ambas caras completamente expuestas y visibles —sin marco cerrado, sin bisel, sin medallón—, foto entera bajo la cúpula de resina delante, anilla plateada superior). Ese frontal verificado se usó como IMAGEN DE REFERENCIA para regenerar las otras seis (hero, QR, chihuahua, beagle, gato, caja), de modo que el dije es el mismo objeto en todas.
- Hero corregido además en lo pendiente: el Cane Corso ahora lleva las orejas NATURALES completas dentro del encuadre (antes recortadas/cortadas).
- Verificación visual: las 7 imágenes finales muestran la misma cuna abierta Arc, a escala pequeña y proporcionada (moneda de 32 mm) en cada animal.

## Corrección 3 — 01-12-2026 (foto real del dije enviada por Abel en el chat)
- Abel señaló por tercera vez que el dije de las imágenes NO era el de Arc y envió la foto exacta del producto: `workspace/user/media_library/image/5b/5b0ae3a0f8b6fbfb2b4d81658e07875fb475e11e527d285da5cce2a98f9816f0.webp` (copia guardada como `client/src/assets/dije-referencia-arc.webp`). En esa foto el dije real es: disco blanco Ø 32 mm con la foto bajo cúpula de resina, abrazado por UN SOLO arco abierto de metal plateado pulido, grueso y liso, en forma de coma — arranca arriba en un bucle con anilla redonda, baja como banda gruesa por un lado, rodea la parte inferior y termina en punta redondeada afilada; el borde superior del disco queda blanco y desnudo, y ambas caras están totalmente expuestas. Nada de anillo cerrado, bisel, jaula, alambres, garras ni ranuras (eso era lo que seguían mostrando las imágenes anteriores: el frontal era un anillo cerrado con ranuras).
- Solución aplicada: regeneradas las 7 imágenes pasando como referencias visuales (1) la foto de Abel y (2) el nuevo detalle frontal verificado, con la descripción cerrada del arco en coma repetida literal en cada prompt. Verificación visual una a una: las 7 muestran el MISMO dije de la foto (frontal entre dedos, trasera con QR centrado sin texto, hero del Cane Corso con orejas completas en el encuadre, caja de terciopelo acolchado con tarjeta en blanco, chihuahua/beagle/gato con la medalla pequeña y proporcionada).
- Textos actualizados: la landing ya no dice «cuna abierta de aluminio»; describe la montura como «arco abierto de metal plateado pulido en forma de coma» (párrafo de detalle, textos alternativos, paso 2 y lista de la caja).

## Corrección 4 — 01-12-2026 (Abel: «exactamente igual que las de Arc» + escala estricta de 32 mm)
- Abel confirmó que la pasada anterior se acercaba pero aún no era el Arc exacto, y exigió escala estricta: en el perro pequeño el dije se veía muy grande; en el grande debe verse pequeño de verdad; lo mismo en gatos.
- Solución aplicada: las 7 imágenes se regeneraron pasando como referencias visuales directas (1) la foto de Abel (`dije-referencia-arc.webp`) y (2) el nuevo detalle frontal verificado, con la descripción cerrada de la coma repetida literal (banda gruesa y lisa; gancho rizado arriba con anilla; rodea derecha y abajo, más gruesa abajo a la derecha; termina en punta de gota abajo a la izquierda; borde superior e izquierdo del disco blancos y desnudos; prohibidos aro cerrado, bisel completo, media luna fina y jaula) y con la fracción de escala escrita en cada prompt: hero ≈ 1/8 del ancho de la cabeza del Cane Corso, chihuahua ≤ 1/3 de su cabeza con anilla corta pegada al collar, beagle ≈ 1/5, gato ≤ 1/4.
- Verificación visual una a una contra la foto de Abel: las 7 muestran el MISMO dije-coma y la escala corregida (chihuahua y gato con medalla moneda pequeña y proporcionada; Cane Corso con el dije pequeño bajo la hebilla). La caja mantiene la tarjeta en blanco, sin texto.

## Corrección 5 — 01-12-2026 (Abel reitera: «exactamente igual» + escala proporcional estricta)
- Nueva regeneración completa de las 7 imágenes con el mismo método de la corrección 4: referencias visuales directas (1) la foto de Abel (`dije-referencia-arc.webp`) y (2) el nuevo detalle frontal verificado (`media-generation-dije-frontal-0-74a845b1-…webp`, copiado a `dije-frontal.webp`), con la descripción cerrada de la coma repetida literal y las fracciones de escala por animal (hero ≈ 1/8 de la cabeza, chihuahua ≤ 1/3 con anilla corta pegada al collar, beagle ≈ 1/5, gato ≤ 1/4).
- Verificación visual una a una: las 7 muestran el MISMO dije-coma de la foto (gancho rizado con anilla, banda gruesa derecha/abajo, más gruesa abajo a la derecha, punta de gota abajo a la izquierda, borde superior e izquierdo del disco desnudos). Escala: el dije del Cane Corso se ve pequeño de verdad bajo la hebilla; chihuahua y gato con medalla moneda pequeña y proporcionada. QR trasero único y centrado, sin texto; tarjeta de la caja en blanco.
- Incidencia corregida dentro de la misma pasada: la primera generación del gato llevaba dentro del disco la foto de un perro negro en vez de la del propio gato; se regeneró exigiendo la cara del mismo British Shorthair y se descartó el archivo erróneo.

## Corrección 6 — 01-12-2026 (Abel: proporción talla única en el beagle y el gato, comparados con el chihuahua)
- Abel pidió que el dije se vea proporcional en el perro mediano (beagle) y en el gato, recordando que es TALLA ÚNICA: el mismo disco de 32 mm en todos los animales, así que su tamaño relativo debe derivarse del tamaño real de cada animal tomando el chihuahua como referencia (allí el disco ≈ 1/3 del ancho de su cabeza).
- Solución aplicada: regeneradas SOLO `perro-mediano.webp` y `gato.webp`, pasando como referencias visuales (1) la foto de Abel del dije Arc y (2) la foto vigente del chihuahua como ancla de escala, con la fracción escrita en cada prompt: beagle ≈ 1/5 del ancho de su cabeza; gato ≈ 1/4 (cabeza de gato ~11–12 cm, parecida a la del chihuahua pero algo mayor). Verificación visual: ambas muestran el mismo dije-coma de la foto, con la foto del propio animal dentro del disco, a la proporción pedida. El chihuahua y el resto de imágenes no se tocaron.
- Texto actualizado: la sección de tallas declara ahora «Es talla única: el mismo dije de 32 mm para todos» y explica la proporción relativa por animal (1/3 chihuahua, 1/5 mediano, 1/4 gato).

## Long-term data behavior
- **Refresh policy**: sin fuentes externas vivas; el contenido del producto y el precio (59 €) son fijos de catálogo definidos por Abel. Sin cron.
- **Growth**: la tabla `orders` crece con cada pedido: datos de contacto y envío obligatorios, datos de la mascota, cantidad y clave del blob de la foto subida. Sin filas semilla: empieza vacía y solo contiene pedidos reales de clientes.
- **Ordering**: pedidos por fecha de creación descendente (uso interno).
- **Time semantics**: `created_at` como instante de creación del pedido.

## Rejected approaches
- **Tried**: fotos reales de stock vía image-search para la galería de razas
  **Why rejected**: marcas de agua, URLs CDN caducas y, sobre todo, ninguna muestra el dije real del producto; la galería generada muestra el mismo dije en cada animal, que es lo que el cliente compra.
- **Tried**: cobrar el envío dentro del precio
  **Why rejected**: Abel decidió expresamente envío aparte según país; la landing muestra 59 € + envío según destino, confirmado antes del envío.
