# Cendán & Amarelo Abogados — web

Sitio estático generado con un script de Python (sin dependencias de ejecución). Se publica tal cual en Vercel o en cualquier hosting.

## Páginas (mantienen las URL de la web anterior)

| URL | Página |
|---|---|
| `/` | Inicio |
| `/despacho-abogados-lugo/` | La firma |
| `/areas-de-practica/` | Áreas de práctica |
| `/abogados-derecho-penal-lugo/` … `/abogados-derecho-laboral-lugo/` | Una página por área (6) |
| `/equipo-profesional/` | Equipo |
| `/actualidad-juridica/` | Actualidad |
| `/contacto/` | Contacto, formulario y preguntas frecuentes |
| `/aviso-legal/`, `/politica-de-cookies-ue/`, `/accesibilidad/` | Legales |

## Actualidad jurídica automática (diaria)

- `.github/workflows/noticias.yml` se ejecuta cada día a las 05:17 UTC (y a mano desde la pestaña Actions).
- `scripts/news.py` descarga RSS de fuentes jurídicas de España y Galicia, puntúa la importancia de cada noticia y guarda en `data/news.json` sólo titular, fuente, fecha, enlace, área y puntuación (no copia el cuerpo de las noticias).
- La web muestra "Hoy" (las seis más importantes) y un archivo de dos semanas filtrable por área.
- Fuentes y criterios: listas `FEEDS` y `WEIGHTS` en `scripts/news.py`.

## Formulario de contacto

- Está en el hero, al final de cada página y en /contacto/. Envía a `api/contact.js` (función de Vercel con Resend).
- Para activarlo: en Vercel, Settings > Environment Variables, añadir `RESEND_API_KEY` (y opcionalmente `CONTACT_TO`, `CONTACT_FROM`). Sin clave, el formulario abre el correo del usuario.

## Navegación agéntica y SEO

- `llms.txt` (resumen), `llms-full.txt` (todo el contenido en texto), `despacho.json` (datos estructurados), `actualidad-juridica/feed.xml` (RSS).
- `robots.txt` permite explícitamente a los rastreadores de IA.
- Guías propias en `/guias-juridicas/` (contenido en `scripts/content.py`, revisar por un letrado) y página `/abogados-galicia/` para posicionar en Galicia y España.

## Editar

- Textos: `scripts/content.py` (áreas, equipo, FAQ, trayectoria, método). Legales: `scripts/legal_content.py`.
- Plantillas: `scripts/build.py`. Iconos: `scripts/icons.py` (Phosphor, MIT; Simple Icons, CC0).
- Estilos: `css/styles.css`. Interacción: `js/main.js`.
- Después de cualquier cambio: `sh scripts/build.sh` (regenera el HTML, el sitemap, `llms.txt` y los `.min`).

## Detalles técnicos

- Línea «moderno formal»: titulares grandes en Hanken Grotesk ligera con el espaciado apretado y una palabra de acento en cursiva EB Garamond naranja; Cinzel sólo para el nombre del despacho (cortina y pie). Tinta azul noche, fondos blanco y piedra, filetes finos y secciones numeradas. Áreas en mosaico 3×2 que se tiñe de azul al pasar el ratón, indicador de horario en directo (hora de Madrid) en la portada, barra superior que se recoge al bajar y gran llamada «¿Hablamos de su caso?» en el pie.
- Recursos modernos (tomados de Harvey y Lacourte, en versión sobria): explorador de áreas con panel de detalle que cambia al pasar el ratón, frase de la firma que se rellena palabra a palabra con el scroll, cifras que cuentan al aparecer, cinta de titulares del día bajo las credenciales y foto del despacho que se abre al hacer scroll (animación ligada al scroll en CSS). Todo se detiene con «reducir movimiento».
- Formas sutiles: fondo blanco con paneles piedra redondeados (16 px) para las secciones alternas; cabecera blanca fija con filete al bajar; botones y filtros con esquina de 8 px; tarjetas, fotos y retratos de 10 px; formularios con filete naranja superior; credenciales en baldosas con borde fino (la primera en azul noche).
- Logotipo: se usa el archivo ORIGINAL (`assets/img/logo-original.png/.webp`, 300x128) sin redibujar ni recolorear, siempre sobre fondo blanco, con anchura fija y altura automática para que nunca se deforme. Para máxima nitidez conviene sustituirlo por la versión vectorial (SVG) cuando el despacho la facilite.
- Panel de accesibilidad (botón «Accesibilidad» abajo a la izquierda): tamaño del texto, espaciado de letras, interlineado, fuente legible, alto contraste, contraste negativo, escala de grises, fondo claro, subrayar enlaces, resaltar títulos, resaltar foco, cursor grande, guía de lectura, detener animaciones y ocultar imágenes. Las preferencias se guardan en el navegador y se aplican antes de pintar la página.
- Cortina de carga (sólo primera visita a la portada): el nombre con la tipografía y la composición del logotipo (capitales romanas, «&» romano naranja, ABOGADOS al 44 %) y una barra fina con una tesela. Dura 1,7 s.
- Portada: titular, formulario de primera valoración y fila de credenciales (los años se calculan solos desde 1973); después, la galería «El despacho», la firma, el índice de las seis áreas, cómo trabajamos, el equipo, la actualidad jurídica y las preguntas frecuentes. Barra superior con dirección, teléfono y correo en escritorio. Tras estudiar las webs de Uría Menéndez, Cuatrecasas, Pérez-Llorca, Garrigues y Slaughter and May se añadieron: la foto del despacho en franja ancha tras la portada, el filtro «Encuentre a su abogado» por área en el equipo y el bloque «Trabaje con nosotros».
- Herramientas de accesibilidad (abajo a la izquierda): tamaño de texto, escala de grises, alto contraste, contraste negativo, fondo claro, subrayar enlaces y fuente legible; se recuerdan en el navegador.
- Navegación agéntica: `llms.txt`, `llms-full.txt`, `despacho.json`, `openapi.json` (acción «solicitar consulta» en `/api/contact`), noticias en JSON Feed (`/actualidad-juridica/noticias.json`) y RSS, acciones `CommunicateAction` en schema.org.
- El CSS minificado se incrusta en cada página (sin petición que bloquee el renderizado): `build.sh` minifica primero y después genera el HTML.
- Foto del despacho (`assets/img/despacho-lugo.*`) en la portada, en «La firma» y en «Contacto».
- Contacto en todas las páginas: botón flotante «Solicitar consulta» (se oculta cuando hay un formulario a la vista), teléfono y formularios en la portada y en el cierre de cada página. El despacho no usa WhatsApp.
- Cursor: el normal del sistema dibujado algo más grande (flecha y mano), sin efectos; la opción «Cursor grande» del panel de accesibilidad lo agranda aún más.
- Lighthouse 96–100 (móvil) y 98–100 (escritorio) en rendimiento, accesibilidad, buenas prácticas y SEO (móvil y escritorio).
- Datos estructurados: `LegalService`/`LocalBusiness`, `Service` por área, `FAQPage`, `BreadcrumbList`.
- `vercel.json` / `.htaccess`: caché, cabeceras de seguridad y redirecciones 301 de los perfiles individuales antiguos.
- El formulario envía a `/api/contact` (Vercel + Resend, variables `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`); si no está configurado, abre el correo del usuario.

Vista local: `python3 -m http.server` y abrir http://localhost:8000
