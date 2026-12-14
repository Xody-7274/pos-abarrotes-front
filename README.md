# POS Abarrotes La Esperanza — Front (Angular)

Interfaz web del **Sistema de gestión para tienda de abarrotes** (7CM2, ESCOM-IPN). Consume el API REST
[`pos-abarrotes-api`](https://github.com/JosueSk8/pos-abarrotes-api) (Spring Boot + Supabase + Render).

Hecho con **Angular 19** (compatible con Node 18.19+): componentes standalone, signals, nuevo control de
flujo (`@if`, `@for`, `@switch`), rutas con carga diferida, `HttpClient` con interceptores funcionales y
formularios reactivos. Sin librerías de UI: el diseño está en `src/styles.scss`.

## Pantallas

| Ruta | Qué hace | Endpoints |
|---|---|---|
| `/inicio` | KPIs (ingresos, ventas, ticket promedio, stock bajo), top de productos, ingresos por método de pago, últimas ventas | `GET /ventas`, `/productos`, `/productos/stock-bajo`, `/detalles-venta` |
| `/punto-de-venta` | Catálogo con búsqueda y lector de código de barras (Enter), carrito con IVA 16 %, cobro y ticket imprimible | `POST /ventas/registrar` |
| `/ventas` | Historial con búsqueda y detalle tipo ticket | `GET /ventas`, `GET /detalles-venta/venta/{id}` |
| `/productos`, `/categorias`, `/proveedores`, `/clientes`, `/empleados`, `/metodos-pago` | CRUD completo con búsqueda y validaciones iguales a las del API | `GET/POST/PUT/DELETE /api/<recurso>` |
| `/archivos` | Subida (arrastrar y soltar, máx. 5 MB), filtro por producto, descarga y borrado | `/api/archivos` |
| `/correo` | Envío de correo con adjunto opcional | `POST /api/correos/enviar` |

**Documentos PDF.** El sistema genera PDFs en el navegador con jsPDF + jspdf-autotable (carga diferida,
no afecta el peso inicial): el **ticket de venta** (botón *Descargar PDF* al cobrar y en el detalle de
cada venta) y el **reporte de ventas** (botón *Reporte PDF* en `/ventas`, respeta la búsqueda activa).
El código está en `src/app/core/pdf-documentos.ts` y `pdf.service.ts`.

Los errores del API (`{ estado, mensaje }`: 400, 404, 409, 413, 500) se muestran como avisos. Si el
servicio de Render está dormido, la barra superior avisa que el servidor se está activando.

## Ejecutar en local

```bash
npm install
npm start            # http://localhost:4200 → usa el API publicado en Render
npm run start:local  # http://localhost:4200 → usa el API corriendo en http://localhost:8080
```

En desarrollo las peticiones van a `/api/...` y el proxy de Angular (`proxy.conf.mjs` o
`proxy.local.mjs`) las reenvía al API, así que **no hace falta CORS**. Para apuntar a otra dirección:
`API_URL=http://localhost:8081 npm run start:local`.

## Compilar y publicar

```bash
npm run build        # genera dist/pos-abarrotes-front/browser
```

La versión de producción llama directo a `https://pos-abarrotes-api.onrender.com`
(`src/environments/environment.ts`). Para eso el API debe permitir CORS: ver
[`docs/backend-cors/`](docs/backend-cors/README.md) (una clase y una variable de entorno).

**Netlify:** el repositorio ya incluye `netlify.toml` (comando de build, carpeta de publicación, Node 20 y
la regla `/* → /index.html` para las rutas de Angular). Solo hay que importar el repositorio en Netlify
(*Add new site → Import an existing project*) y desplegar. Después, agrega el dominio que te asigne
Netlify (`https://<tu-sitio>.netlify.app`) a `CORS_ORIGINS` en el API (ver abajo); sin eso el navegador
bloquea las peticiones y aparece el aviso de CORS.

**Render (Static Site):** Build command `npm ci && npm run build`, Publish directory
`dist/pos-abarrotes-front/browser`, y en *Redirects/Rewrites* agrega `/*` → `/index.html` (Rewrite) para
que funcionen las rutas al recargar la página.

## Estructura

```
src/app
  core/        modelos (espejo de las entidades), ApiService, interceptores, toasts, estado del API, cálculo de IVA
  shared/      íconos SVG, toasts, diálogo de confirmación, ticket
  layout/      menú lateral + barra superior
  pages/
    inicio/        panel principal
    punto-venta/   caja
    ventas/        historial
    crud/          pantalla de catálogo genérica + configuración por entidad (crud-config.ts)
    archivos/      gestión de archivos
    correo/        envío de correos
```

Para agregar un catálogo nuevo basta con añadir su entrada en `pages/crud/crud-config.ts` y una ruta en
`app.routes.ts`.
