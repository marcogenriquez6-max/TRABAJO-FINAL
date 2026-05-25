# SIGEEN — Sistema Integral de Gestión de Encomiendas y Envíos

**NovaCargo Transportes SRL**

Proyecto Académico — Universidad Privada de Orupo  
Carrera: Ingeniería de Sistemas  
Materia: Módulo III — Grupo 2  
Docente: Ing. Cesar Vincenty

---

## Integrantes

| Nombre | Rol |
|--------|-----|
| Marco Gabriel Enriquez Saavedra | Backend Developer / Arquitecto |
| Flor Wara Juaniquina Inca | Frontend Developer / UI/UX |
| Alexander Romero | QA / Documentación |

---

## Resumen Ejecutivo

SIGEEN es una plataforma web full-stack para la gestión integral de encomiendas y envíos de la empresa NovaCargo Transportes SRL. El sistema permite administrar clientes, sucursales, empleados, encomiendas, envíos con seguimiento en tiempo real, pagos, facturación electrónica y generación de reportes ejecutivos. Construido con Angular 21 y NestJS 11 sobre PostgreSQL, desplegable mediante Docker Compose.

**Estado del proyecto:** Producción lista — 100% funcional, 0 errores de compilación en frontend y backend.  
**Última reestructuración:** Timestamps + auditoría en todas las entidades, factura completa (subtotal/impuesto/descuento/total/QR), 7 estados de envío con timeline visual, dashboard con gráficos SVG.

---

## Tecnologías

### Backend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| NestJS | 11.1.19 | Framework backend Node.js con decoradores y DI |
| TypeORM | 0.3.28 | ORM para PostgreSQL con repository pattern |
| PostgreSQL | 15+ | Base de datos relacional ACID |
| Passport + JWT | 0.7.0 / 11.0.2 | Autenticación stateless con tokens |
| Swagger / OpenAPI | 11.4.1 | Documentación interactiva de API |
| bcrypt | 6.0.0 | Hashing de contraseñas (salt rounds: 10) |
| class-validator | 0.15.1 | Validación declarativa de DTOs |
| class-transformer | — | Transformación de tipos en DTOs |
| Helmet | — | Seguridad HTTP (headers) |
| Throttler | — | Rate limiting (60 req/min) |
| Jest | 30.3.0 | Pruebas unitarias (77 tests, 10 suites) |

### Frontend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Angular | 21.2.0 | Framework SPA con Signals |
| TailwindCSS | 3.4.19 | Estilos utilitarios + animaciones personalizadas |
| RxJS | 7.8.0 | Comunicación reactiva con la API |
| Signals | nativo | Estado reactivo sin librerías externas |
| Vitest | 4.0.8 | Pruebas unitarias |
| Vite | — | Bundler y dev server |

### DevOps

| Tecnología | Propósito |
|------------|-----------|
| Docker | Contenerización de servicios |
| Docker Compose | Orquestación multi-servicio |
| Nginx | Servidor web frontend (producción) |

---

## Funcionalidades Implementadas

### Autenticación y Roles
- Login con JWT (3 roles: admin, operador, empleado)
- Sidebar dinámico según rol del usuario
- Guards en backend y frontend
- Protección de rutas y endpoints por rol

### Módulos CRUD Completos

| Módulo | Crear | Leer | Editar | Eliminar | Búsqueda | Paginación |
|--------|:----:|:----:|:------:|:--------:|:--------:|:----------:|
| Clientes | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Sucursales | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Encomiendas | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Envíos | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Seguimiento | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Pagos | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Facturas | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Usuarios | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Empleados | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

### Características Destacadas

**Encomiendas:**
- Código auto-incremental (ENC001, ENC002...)
- Validación de unicidad de código
- Relación con remitente y destinatario (clientes)
- Detalles con tipos de paquete y cantidades
- Seguro opcional por encomienda

**Envíos:**
- Generación automática desde encomienda seleccionada
- Validación: una encomienda = un envío (no duplicados)
- Cambio de estado con seguimiento automático (7 estados)
- Costo, fechas, sucursales origen/destino
- **Timeline visual** moderno con marcadores animados

**Pagos y Facturación:**
- Pago asociado a envío (método: Efectivo/QR/Tarjeta/Transferencia)
- Factura opcional al registrar pago
- Número de factura auto-generado: FAC-{código_encomienda}
- Factura completa: subtotal, impuesto, descuento, total, código QR, observación
- Relación 1:1 pago-factura

**Clientes:**
- Contactos de emergencia asociados
- Sucursales de preferencia (relación N:M)
- Validación de CI único
- Protección contra eliminación si tiene encomiendas activas

**Dashboard:**
- KPIs animados: clientes, envíos activos, facturas, ingresos
- Timeline de actividad reciente
- Top clientes con ranking visual
- **SVG Bar chart** animado de ingresos por método
- **SVG Donut chart** interactivo de envíos por estado (7 segmentos)
- 0 dependencias externas de gráficos

**Reportes:**
- Resumen general del sistema
- Ingresos agrupados por método de pago
- Envíos por estado (7 estados del flujo logístico)
- Top 10 clientes con más encomiendas
- Document-style layout para impresión
- Exportación a CSV profesional

**Diseño UI/UX:**
- Sidebar colapsable con glow activo y gradientes
- Glassmorphism en cards y modales
- Animaciones premium (fade-in-up, scale-in, float)
- Modales con backdrop blur, iconos SVG, animación suave
- Toasts con barra de progreso
- 0 llamadas a alert() / confirm() nativos
- Diseño responsive (320px a 1920px)
- Tema oscuro background grid + gradient radial

---


## Arquitectura

```
┌──────────────────────────────────────────────────────────────┐
│                    Cliente (Angular 21)                       │
│  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  Pages  │  │ Services │  │  Guards  │  │ Interceptors │  │
│  │ (11)    │  │ Api/Auth │  │ authGuard│  │ JWT Token    │  │
│  └────┬────┘  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
│       └────────────┴─────────────┴────────────────┘          │
│                         │ HTTP (proxy)                        │
├─────────────────────────┼────────────────────────────────────┤
│                Nginx (producción) / Proxy dev                 │
├─────────────────────────┼────────────────────────────────────┤
│                    Servidor (NestJS 11)                       │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  Controllers → Services → Repositories → TypeORM     │    │
│  │  Guards (JWT + Roles) → Interceptors → Filters       │    │
│  │  Swagger / OpenAPI                                   │    │
│  └──────────────────────┬───────────────────────────────┘    │
├──────────────────────────┼───────────────────────────────────┤
│                  PostgreSQL 15+                               │
│  17 tablas: cliente, sucursal, encomienda, envio,            │
│  seguimiento, pago, factura, usuario, empleado, etc.         │
└──────────────────────────────────────────────────────────────┘
```

---

## Estructura del Proyecto

```
proyecto_final/
├── src/                          # Backend NestJS
│   ├── auth/                     # Autenticación (JWT + Roles)
│   │   ├── guards/               # JwtAuthGuard, RolesGuard
│   │   ├── decorators/           # @Roles()
│   │   └── dtos/                 # LoginDto
│   ├── cliente/                  # CRUD + Contactos + Sucursales N:M
│   │   ├── entities/             # Cliente, ContactoCliente
│   │   ├── repositories/        # Consultas personalizadas
│   │   └── dtos/                 # 4 DTOs de entrada/salida
│   ├── sucursal/                 # CRUD con empleados y clientes
│   ├── encomienda/               # CRUD + Detalles + Seguro + TipoPaquete
│   │   ├── entities/             # Encomienda, DetalleEncomienda, Seguro
│   │   └── dtos/                 # 7 DTOs
│   ├── envio/                    # Envíos + Seguimiento + Estados
│   │   ├── entities/             # Envio, Seguimiento, EstadoEnvio
│   │   └── dtos/                 # 6 DTOs
│   ├── entrega/                  # Registro de entregas
│   ├── pago/                     # Pagos + PagoConFactura
│   ├── factura/                  # Facturación (FAC-{codigo})
│   ├── usuario/                  # Gestión de usuarios del sistema
│   ├── empleado/                 # Gestión de empleados
│   ├── dashboard/                # KPIs + actividad reciente
│   ├── reportes/                 # 4 reportes ejecutivos
│   ├── seed/                     # Datos semilla en 9 tablas
│   ├── common/                   # PaginationDto, filtros, interceptors
│   ├── main.ts                   # Entry point (puerto 3000)
│   └── app.module.ts             # Módulo raíz
├── frontend/                     # Aplicación Angular 21
│   ├── src/app/
│   │   ├── components/           # Sidebar, Header, MainLayout, Pagination
│   │   ├── pages/                # 11 páginas standalone
│   │   │   ├── login/            # Login con background animado
│   │   │   ├── dashboard/        # KPIs + gráficos
│   │   │   ├── clientes/         # CRUD completo
│   │   │   ├── sucursales/
│   │   │   ├── encomiendas/
│   │   │   ├── envios/
│   │   │   ├── seguimiento/
│   │   │   ├── pagos/
│   │   │   ├── facturas/
│   │   │   ├── usuarios/
│   │   │   ├── empleados/
│   │   │   └── reportes/
│   │   ├── services/             # 7 servicios
│   │   ├── guards/               # authGuard
│   │   ├── interceptors/         # JWT interceptor
│   │   └── models/               # 10 interfaces
│   ├── nginx.conf                # Proxy inverso producción
│   ├── Dockerfile                # Build multi-etapa
│   └── proxy.conf.json           # Proxy desarrollo
├── docker-compose.yml            # 3 servicios: db + api + frontend
├── Dockerfile                    # Backend multi-etapa
├── database.sql                  # Esquema completo
├── .env                          # Variables de entorno
└── README.md                     # Este archivo
```

---

## Instalación y Ejecución

### Requisitos Previos

- Node.js 18+ y npm
- PostgreSQL 15+
- Docker y Docker Compose (opcional para producción)
- Angular CLI (`npm install -g @angular/cli`)

### Opción 1: Docker Compose (Recomendado para Producción)

```bash
# Clonar y ejecutar
git clone <repo>
cd proyecto_final
docker-compose up --build

# Servicios disponibles:
# Frontend:  http://localhost:4200
# API:       http://localhost:3000/api
# Swagger:   http://localhost:3000/api
```

### Opción 2: Desarrollo Manual

**Base de datos:**
```bash
psql -U postgres -c "CREATE DATABASE sisenc;"
psql -U postgres -d sisenc -f database.sql
```

**Backend:**
```bash
# En la raíz del proyecto
npm install
npm run start:dev
# API en http://localhost:3000/api
```

**Frontend:**
```bash
cd frontend
npm install
npm start
# Frontend en http://localhost:4200
# Proxy automático a backend en :3000
```

### Usuarios por Defecto

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| admin | admin123 | Administrador |
| supervisor | admin123 | Administrador |
| operador1 | admin123 | Operador |
| empleado1 | admin123 | Empleado |
| empleado2 | admin123 | Empleado |

---

## API — Endpoints Principales

### Autenticación
```
POST /api/auth/login        → { nombre_usuario, password } → JWT
```

### Dashboard
```
GET  /api/dashboard          → KPIs del sistema
```

### CRUD (todos con GET, POST, PATCH, DELETE)

| Recurso | Endpoint Base | Roles |
|---------|--------------|-------|
| Clientes | `/api/clientes` | admin, operador |
| Sucursales | `/api/sucursales` | admin, operador |
| Encomiendas | `/api/encomiendas` | admin, operador |
| Envíos | `/api/envios` + `/api/envios/generar` | admin, operador |
| Seguimientos | `/api/seguimientos` | admin, operador, empleado |
| Pagos | `/api/pagos` + `/api/pagos/envio/:id` | admin, operador |
| Facturas | `/api/facturas` + `/api/facturas/pago/:id` | admin, operador |
| Usuarios | `/api/usuarios` | admin |
| Empleados | `/api/empleados` | admin |
| Estados Envío | `/api/estados-envio` | admin, operador, empleado |
| Tipos Paquete | `/api/tipo-paquete` | admin, operador |

### Reportes
```
GET  /api/reportes/resumen     → Resumen general
GET  /api/reportes/ingresos    → Ingresos por método pago
GET  /api/reportes/envios      → Envíos por estado
GET  /api/reportes/clientes    → Top 10 clientes
```

### Parámetros de Listado
```
?page=1&limit=10&sortBy=nombre&order=ASC&search=texto
```

---

## Base de Datos

### 17 Tablas

| Tabla | Descripción |
|-------|-------------|
| cliente | Clientes (remitentes y destinatarios) |
| contacto_cliente | Contactos de emergencia N:1 |
| cliente_sucursal | Relación N:M clientes ↔ sucursales |
| sucursal | Sucursales de NovaCargo |
| tipo_paquete | Catálogo: Caja, Sobre, Paquete |
| encomienda | Encomiendas con código único |
| detalle_encomienda | Detalles por tipo de paquete |
| seguro | Seguros opcionales por encomienda |
| estado_envio | Catálogo: 7 estados (Registrado → Recibido → En revisión → En tránsito → En sucursal → En reparto → Entregado) |
| envio | Envíos generados (1:1 con encomienda) |
| seguimiento | Historial de cambios de estado |
| entrega | Registro de entrega física |
| usuario | Usuarios del sistema |
| empleado | Empleados por sucursal |
| pago | Pagos por envío |
| factura | Facturas por pago (1:1) |

### Reglas de Negocio

- Código de encomienda único y auto-incremental (ENC001+)
- Una encomienda genera exactamente un envío
- Un pago por envío (monto debe ser > 0)
- Una factura por pago (número FAC-{código})
- No se puede eliminar un cliente con encomiendas activas
- Al crear envío, si no se especifica estado, se asigna "Registrado"

---

## Pruebas

### Backend (77 tests, 10 suites)

```bash
npm test                    # Todas las pruebas
npm run test:cov            # Con cobertura
npm run test:watch          # Modo watch
```

| Suite | Tests | Cobertura |
|-------|-------|-----------|
| ClienteService | 6 | CRUD + ConflictException |
| EncomiendaService | 9 | CRUD + detalles + seguro |
| EnvioService | 8 | CRUD + generar + estado |
| PagoService | 7 | CRUD + factura |
| UsuarioService | 8 | CRUD + validación |
| SucursalService | 10 | CRUD + conflictos |
| EmpleadoService | 12 | CRUD + sucursal |
| EntregaService | 9 | CRUD + duplicados |
| FacturaService | 10 | CRUD + relación pago |
| AuthService | 6 | Login + validación |

### Frontend

```bash
cd frontend
ng test
```

### Verificación Manual (POSTMAN / curl)

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"nombre_usuario":"admin","password":"admin123"}'

# Listar clientes (con token)
curl http://localhost:3000/api/clientes \
  -H "Authorization: Bearer <token>"
```

---

## Docker

```bash
# Construir e iniciar todos los servicios
docker-compose up --build

# Modo detached (background)
docker-compose up -d

# Ver logs en vivo
docker-compose logs -f

# Detener servicios
docker-compose down

# Reconstruir un servicio específico
docker-compose build api
docker-compose build frontend
```

### Servicios

| Servicio | Puerto | Tecnología |
|----------|--------|------------|
| db | 5432 | PostgreSQL 15 Alpine |
| api | 3000 | NestJS (Node 20 Alpine) |
| frontend | 4200 | Nginx + Angular compilado |

---

## Variables de Entorno

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=sisenc

JWT_SECRET=sisenc-secret-key-change-in-production
JWT_EXPIRES=8h
CORS_ORIGIN=*
```

Para producción, cambiar:
- `JWT_SECRET` por una clave segura (mínimo 32 caracteres)
- `CORS_ORIGIN` por el dominio del frontend
- `DB_PASSWORD` por una contraseña robusta

-