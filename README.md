# ⚽ FutZone Frontend

<p align="center">
  <strong>Experiencia web de FutZone</strong><br>
  Alquiler de canchas de fútbol y tienda online de productos deportivos.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white" />
  <img src="https://img.shields.io/badge/Axios-HTTP-5A29E4" />
  <img src="https://img.shields.io/badge/Vercel-Deployment-000000?logo=vercel&logoColor=white" />
</p>

---

## 📌 Descripción

FutZone es una plataforma web orientada al ámbito deportivo que permite a los usuarios explorar canchas de fútbol, realizar reservas y comprar productos e insumos deportivos desde una experiencia integrada.

Este repositorio contiene el frontend de FutZone, desarrollado con React y Vite. La aplicación consume la API REST del backend para gestionar usuarios, canchas, reservas, productos, compras y pagos.

## ✨ Funcionalidades

### 🌐 Sitio público

- Página de inicio con banners y contenido destacado.
- Exploración de canchas de fútbol.
- Visualización de detalles de canchas.
- Galería de contenido deportivo.
- Página institucional de quiénes somos.
- Formulario y sección de contacto.

### 🔐 Autenticación y cuentas

- Registro de usuarios.
- Inicio de sesión.
- Verificación de códigos.
- Recuperación de contraseñas.
- Protección de rutas privadas.
- Gestión de sesión mediante contexto de autenticación.
- Página de cuenta personal.

### 🏟️ Reservas

- Exploración de canchas.
- Visualización de información y detalles.
- Selección de turnos.
- Gestión de reservas personales.
- Consulta de reservas desde el área del cliente.

### 🛒 Tienda online

- Catálogo de productos deportivos.
- Visualización de detalles de productos.
- Carrito de compras.
- Gestión de compras.
- Consulta del historial de pedidos.

### 💳 Pagos

- Integración del flujo de compra con Mercado Pago.
- Pantalla de pago exitoso.
- Pantalla de pago pendiente.
- Pantalla de pago fallido.

### 👑 Panel administrativo

- Dashboard administrativo.
- Gestión de usuarios.
- Gestión de canchas.
- Gestión de productos.
- Gestión de reservas.
- Gestión de ventas.

### ⚽ Experiencia interactiva

- Showroom 3D de productos deportivos.
- FutZoneBot, asistente virtual integrado en la plataforma.

## 🛠️ Tecnologías

| Tecnología | Uso |
|---|---|
| React 19 | Construcción de interfaces |
| Vite 8 | Entorno de desarrollo y build |
| JavaScript ES Modules | Lógica de aplicación |
| React Router | Navegación y rutas |
| React Bootstrap | Componentes de interfaz |
| Bootstrap 5 | Estilos y diseño responsive |
| Axios | Comunicación HTTP con el backend |
| React Hook Form | Gestión de formularios |
| React Icons | Iconografía |
| SweetAlert2 | Alertas y notificaciones |
| ESLint | Análisis estático y calidad de código |
| Vercel | Despliegue del frontend |

## 📂 Estructura del proyecto

```text
FutZone-Frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── canchas/
│   │   ├── chatbot/
│   │   ├── inicio/
│   │   ├── layout/
│   │   └── reservas/
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── helpers/
│   │   ├── alertas.js
│   │   ├── api.js
│   │   ├── canchas.js
│   │   ├── contacto.js
│   │   ├── fechas.js
│   │   ├── formatos.js
│   │   └── mensajes.js
│   ├── pages/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── cliente/
│   │   ├── pagos/
│   │   ├── publicas/
│   │   └── tienda/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env
├── package.json
├── pnpm-lock.yaml
└── vite.config.js
```

## ⚙️ Instalación

### Requisitos previos

- Node.js compatible con Vite 8.
- pnpm.
- FutZone Backend en ejecución o desplegado.

### 1. Clonar el repositorio

```bash
git clone https://github.com/BenjaFedev/FutZone-Frontend.git
cd FutZone-Frontend
```

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto.

```env
VITE_API_URL=http://localhost:3000
```

Esta variable define la URL base del backend.

En producción debe configurarse con la URL pública del backend desplegado.

### 4. Ejecutar en desarrollo

```bash
pnpm dev
```

Vite iniciará el servidor de desarrollo y mostrará la URL local de acceso.

### 5. Generar build de producción

```bash
pnpm build
```

Los archivos optimizados se generan en la carpeta `dist`.

### 6. Previsualizar el build

```bash
pnpm preview
```

## 📜 Scripts disponibles

| Comando | Descripción |
|---|---|
| `pnpm dev` | Inicia el servidor de desarrollo |
| `pnpm build` | Genera el build de producción |
| `pnpm lint` | Ejecuta ESLint |
| `pnpm preview` | Previsualiza el build generado |

## 🔌 Comunicación con el Backend

El frontend consume la API REST de FutZone para gestionar las operaciones principales de la plataforma.

La URL base se configura mediante la variable de entorno:

```env
VITE_API_URL=
```

El backend centraliza la autenticación, las operaciones sobre la base de datos, las reservas, las compras, los pagos y los servicios externos.

## 🚀 Despliegue

El frontend está preparado para desplegarse en Vercel.

### Configuración recomendada

| Parámetro | Valor |
|---|---|
| Framework Preset | Vite |
| Build Command | `pnpm build` |
| Output Directory | `dist` |
| Install Command | `pnpm install` |

Configurar `VITE_API_URL` en las variables de entorno de Vercel con la URL pública del backend.

## 👥 Equipo

Proyecto desarrollado como parte de una experiencia de formación Full Stack, mediante trabajo colaborativo, organización de tareas y control de versiones con Git y GitHub.

## 📄 Licencia

Proyecto privado de desarrollo académico. No se encuentra publicado bajo una licencia de distribución abierta.
