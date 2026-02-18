# CASEWORLD ENTERPRISE 🚀

Sistema completo de e-commerce para carcasas personalizadas tipo Amazon/Temu/Shein.

## ✨ Características

### Frontend
- ⚛️ React 18 + TypeScript
- 🎨 Tailwind CSS + shadcn/ui
- 🎬 Animaciones con Framer Motion + GSAP
- 📱 Diseño responsive (mobile-first)
- 🌙 Tema oscuro futurista
- ⚡ Vite para build rápido

### Backend
- 🟢 Node.js + Express
- 🍃 MongoDB + Mongoose
- 🔐 JWT Authentication
- 📧 Sistema de emails
- 🔔 WebSockets para tiempo real
- 🛡️ Seguridad (Helmet, Rate Limiting)

### Funcionalidades
- ✅ Autenticación completa (registro, login, 2FA-ready)
- ✅ Catálogo con filtros y búsqueda
- ✅ Carrito de compras persistente
- ✅ Checkout multi-paso
- ✅ Sistema de tracking tipo Temu/Shein
- ✅ Panel de administración
- ✅ Gestión de pedidos
- ✅ Portal del productor
- ✅ Notificaciones (email, push, SMS-ready)
- ✅ Pasarela de pagos (Stripe-ready)

## 🚀 Instalación Rápida

### 1. Clonar e instalar dependencias

```bash
# Backend
cd backend
npm install

# Frontend (en otra terminal)
cd ../
npm install
```

### 2. Configurar variables de entorno

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp .env.example .env
```

Edita los archivos `.env` con tus configuraciones.

### 3. Iniciar MongoDB

Asegúrate de tener MongoDB corriendo localmente o usa MongoDB Atlas.

### 4. Poblar base de datos (opcional)

```bash
cd backend
npm run seed
```

Esto creará:
- Admin: `admin@caseworld.com` / `admin123`
- Cliente: `cliente@ejemplo.com` / `customer123`
- Productor: `productor@caseworld.com` / `producer123`
- 5 productos de ejemplo

### 5. Iniciar servidores

```bash
# Backend (puerto 5000)
cd backend
npm run dev

# Frontend (puerto 5173)
cd ../
npm run dev
```

## 📁 Estructura del Proyecto

```
caseworld-enterprise/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Controladores de la API
│   │   ├── models/          # Modelos de MongoDB
│   │   ├── routes/          # Rutas de la API
│   │   ├── middleware/      # Middlewares (auth, seguridad)
│   │   ├── services/        # Servicios (email, etc.)
│   │   └── utils/           # Utilidades
│   ├── .env.example
│   └── package.json
├── src/
│   ├── components/          # Componentes React
│   ├── pages/               # Páginas
│   ├── store/               # Estado global (Zustand)
│   ├── services/            # API calls
│   ├── types/               # TypeScript types
│   └── styles/              # Estilos globales
├── .env.example
└── package.json
```

## 🔐 Variables de Entorno

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/caseworld
JWT_SECRET=tu-super-secret-key
FRONTEND_URL=http://localhost:5173
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=tu-api-key
STRIPE_SECRET_KEY=sk_test_...
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
VITE_FRONTEND_URL=http://localhost:5173
```

## 🎯 Uso

### Cliente
1. Regístrate o inicia sesión
2. Explora el catálogo
3. Personaliza tu funda (si es personalizable)
4. Agrega al carrito
5. Completa el checkout
6. Sigue tu pedido con el número de tracking

### Administrador
1. Accede a `/admin`
2. Credenciales: `admin@caseworld.com` / `admin123`
3. Gestiona productos, pedidos y usuarios
4. Visualiza estadísticas y reportes

### Productor
1. Accede con credenciales de productor
2. Ve pedidos asignados
3. Actualiza estados de producción
4. Sube evidencias de productos terminados

## 📦 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `POST /api/auth/verify-email` - Verificar email
- `POST /api/auth/refresh-token` - Refresh token

### Productos
- `GET /api/products` - Listar productos
- `GET /api/products/:id` - Detalle de producto
- `POST /api/products` - Crear producto (Admin)
- `PUT /api/products/:id` - Actualizar producto (Admin)

### Carrito
- `GET /api/cart` - Ver carrito
- `POST /api/cart/add` - Agregar item
- `PUT /api/cart/item/:id` - Actualizar cantidad
- `DELETE /api/cart/item/:id` - Eliminar item

### Pedidos
- `POST /api/orders` - Crear pedido
- `GET /api/orders/my-orders` - Mis pedidos
- `GET /api/orders/tracking/:number` - Tracking público
- `PUT /api/orders/:id/status` - Actualizar estado (Admin)

### Admin
- `GET /api/admin/dashboard` - Estadísticas
- `GET /api/admin/users` - Listar usuarios
- `GET /api/admin/reports/sales` - Reporte de ventas

## 🎨 Personalización

### Temas
El sistema usa Tailwind CSS. Puedes modificar colores en `tailwind.config.js`.

### Animaciones
Las animaciones están en:
- `src/pages/Home.tsx` - Animaciones del hero
- `src/index.css` - Animaciones globales

## 🚀 Despliegue

### Backend (Railway/Render/Heroku)
1. Sube el código a GitHub
2. Conecta tu cuenta de Railway/Render
3. Configura variables de entorno
4. Deploy automático

### Frontend (Vercel/Netlify)
1. Sube el código a GitHub
2. Conecta con Vercel/Netlify
3. Configura `VITE_API_URL` con la URL del backend
4. Deploy

## 🛠️ Tecnologías

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- GSAP
- Zustand
- React Query
- Axios

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Nodemailer
- Socket.io
- Stripe SDK

## 📄 Licencia

MIT License - Libre para uso comercial.

## 🤝 Soporte

Para soporte o preguntas, contacta a: soporte@caseworld.com

---

**CaseWorld Enterprise** - Hecho con ❤️ para emprendedores
