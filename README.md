# 🏫 Gestor de Escuelas

**Gestor de Escuelas** es una plataforma multisitio para la administración de instituciones educativas.  
Incluye un **backend** basado en **Fastify + GraphQL + Prisma (PostgreSQL)** y un **frontend SSR** con **SolidStart**, **TailwindCSS** y **GridJS**.  
Todo el sistema corre mediante **Docker Compose**, lo que facilita el despliegue, la ejecución de pruebas y la integración continua.

---

## 🧱 Arquitectura general

```mermaid
flowchart LR
  subgraph Frontend [SolidStart SSR]
    UI[🧩 UI Components]
    Router[🔀 Router]
    GraphQLClient[🛰 graphql-request]
  end

  subgraph Backend [Fastify + Mercurius]
    Schema[📜 GraphQL Schema]
    Resolvers[⚙️ Resolvers]
    Prisma[🗄 Prisma ORM]
  end

  subgraph DB [PostgreSQL]
    Data[(Base de Datos)]
  end

  UI --> Router --> GraphQLClient --> Backend
  Backend --> Prisma --> Data
```

---

## ⚙️ Variables de entorno

Archivo: **`.env`** (en la raíz del proyecto)

```bash
DOMAIN=midominio.dev
BACKEND_PORT=4000
FRONTEND_PORT=3000
MINIO_PORT=9000

MINIO_ROOT_USER=minio_user
MINIO_ROOT_PASSWORD=minio_password_secret

POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=multitenant
DATABASE_URL=postgresql://postgres:postgres@db:5432/multitenant

S3_ENDPOINT=http://minio:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=9smCrsCh84ncLDk1OzGS
S3_SECRET_KEY=hVrcJS4NluoLZibTcvDUpSCaK0h4Pu0lvxksOat0
S3_BUCKET=avatars
PUBLIC_S3_URL=https://s3.midominio.dev

MAX_AVATAR_SIZE=2097152
UPLOAD_MODE=presigned
VITE_BACKEND_URL=http://localhost:4000
```

📘 **Notas:**
- `DOMAIN` se usan para la configuración SSL en despliegues con proxy reverso.
- `DATABASE_URL` debe coincidir con los valores definidos para PostgreSQL en el `docker-compose.yml`.
- `S3_*` define el almacenamiento de archivos en MinIO o S3 compatible.
- `VITE_BACKEND_URL` se utiliza en el frontend para apuntar al backend GraphQL.
- Los puertos definidos (`BACKEND_PORT` y `FRONTEND_PORT`) se mapean automáticamente por Docker Compose.

---

## 🐳 Ejecución con Docker Compose

### 1️⃣ Levantar el entorno completo

```bash
./generate-env.sh
docker compose --env-file .env up --build
```

Esto iniciará los siguientes servicios:

| Servicio   | Puerto Host | Puerto Interno | Descripción |
|-------------|--------------|----------------|--------------|
| **frontend** | 3000 | 3000 | SolidStart SSR |
| **backend**  | 4000 | 4000 | API GraphQL (Fastify) |
| **db**       | 5432 | 5432 | PostgreSQL |
| **minio**    | 9000 | 9000 | Almacenamiento S3 compatible |
| **php-site** | 81   | 8080 | Espacio para sitio PHP |

---

### 2️⃣ Inicializar base de datos

Ejecuta las migraciones Prisma y opcionalmente el seed:

```bash
docker compose exec backend npx prisma generate 
docker compose exec backend npm run migrate 
docker compose exec backend npm run seed
```

---

## 📁 Estructura del proyecto

```
.
├── backend/
│   ├── graphql/           # Resolvers y esquemas GraphQL
│   ├── prisma/            # Definiciones y migraciones Prisma
│   ├── __mocks__/         # Datos simulados para pruebas
│   ├── __tests__/         # Pruebas unitarias con Vitest
│   ├── index.js           # Punto de entrada de Fastify
│   ├── package.json
│   └── Dockerfile
│
├── frontend/
│   ├── src/               # Componentes y vistas SolidJS
│   ├── tests-e2e/         # Pruebas E2E con Playwright
│   ├── playwright.config.js
│   ├── package.json
│   ├── Dockerfile
│   └── .vinxi/            # Salida de compilación SSR
│
├── phpsite/
│   └── ./                 # Sitio Web cargado via proxy
│
└── docker-compose.yml
```

---

## 🧰 Scripts útiles

### Backend
| Comando | Descripción |
|----------|--------------|
| `npm run dev` | Arranca Fastify con Nodemon |
| `npm run migrate` | Ejecuta migraciones Prisma |
| `npm run seed` | Carga datos iniciales |
| `npm run test` | Ejecuta todas las pruebas con cobertura (Vitest) |
| `npm run test:unit` | Pruebas unitarias de resolvers |

### Frontend
| Comando | Descripción |
|----------|--------------|
| `npm run dev` | Modo desarrollo con Vinxi |
| `npm run build` | Compila el proyecto para producción |
| `npm run start` | Inicia servidor SSR de producción |
| `npm run test` | Ejecuta pruebas E2E con Playwright |
| `npm run test:ui` | Abre la interfaz visual de Playwright |

---

## 🧪 Ejecución de pruebas

> ⚠️ **Requisito:**  
> Las pruebas de frontend deben ejecutarse con el entorno **productivo** levantado (`SSR` en puerto `3001`).

### Paso 1️⃣ – Compilar el frontend
```bash
docker compose exec frontend npm run build
```

### Paso 2️⃣ – Levantar entorno productivo
Ejecuta el frontend en modo producción dentro del contenedor (puerto `3001`):

```bash
docker compose exec frontend env PORT=3001 npm run start
```

Esto iniciará el servidor SSR en  
👉 **http://localhost:3001**

Asegúrate de que el backend siga activo en el puerto `4000`.

### Paso 3️⃣ – Ejecutar las pruebas E2E
Con el entorno productivo corriendo, ejecuta:

```bash
docker compose exec frontend npm run test
```

Modo visual (para depurar):
```bash
docker compose exec frontend npm run test:ui
```

💡 Estas pruebas usan **mocks**, tanto en el backend como en el frontend, por lo que no requieren datos reales.

---

## 🧑‍💻 Mocks de desarrollo

Los mocks permiten probar el sistema sin conexión a base de datos ni dependencias externas.

- **Backend:** `backend/__mocks__/`
- **Frontend:** `frontend/tests-e2e/` y configuraciones en Playwright.

---

## 🧹 Limpieza del entorno

Para detener los servicios y eliminar volúmenes:

```bash
docker compose down -v
```

---

## 🧾 Licencia

Proyecto distribuido bajo la licencia **MIT**.  
© 2025 - DEEP-LIKE