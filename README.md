# 🛒 E-Commerce Backend - Entrega Final

Proyecto backend de una tienda en línea construido con **Express.js**, **MongoDB** y **Handlebars**, con autenticación mediante Socket.io para actualizaciones en tiempo real.

## 📋 Requisitos Cumplidos

### ✅ Persistencia

- **MongoDB** como sistema de persistencia principal
- Modelos Mongoose con validaciones y referencias
- Índices optimizados para búsquedas

### ✅ Endpoints API

#### Productos (`/api/products`)

- **GET /** - Listar productos con filtros, paginación y ordenamiento
  - `limit` (default: 10) - Productos por página
  - `page` (default: 1) - Número de página
  - `query` - Filtrar por categoría o disponibilidad
  - `sort` (asc/desc) - Ordenar por precio
  - Response incluye metadatos: `totalPages`, `prevPage`, `nextPage`, `hasPrevPage`, `hasNextPage`, `prevLink`, `nextLink`

- **GET /:pid** - Obtener producto por ID
- **POST /** - Crear nuevo producto
- **PUT /:pid** - Actualizar producto
- **DELETE /:pid** - Eliminar producto

#### Carritos (`/api/carts`)

- **POST /** - Crear nuevo carrito
- **GET /:cid** - Obtener carrito con productos populados
- **POST /:cid/products/:pid** - Agregar producto al carrito
- **DELETE /:cid/products/:pid** - Eliminar producto específico del carrito
- **PUT /:cid/products/:pid** - Actualizar cantidad de un producto
- **DELETE /:cid** - Vaciar carrito completamente
- **PUT /:cid** - Actualizar todos los productos del carrito

### ✅ Vistas Handlebars

#### Rutas de Navegación

- **GET /** - Página de inicio
- **GET /products** - Listado de productos con paginación
- **GET /products/:pid** - Detalles del producto
- **GET /carts/:cid** - Visualizar carrito

#### Funcionalidades

- Filtrados por categoría y disponibilidad
- Ordenamiento por precio (ascendente/descendente)
- Paginación con links directos
- Botones para agregar al carrito
- Gestión de carrito (aumentar/disminuir cantidad, eliminar, vaciar)
- Cálculo automático de subtotales

## 🚀 Instalación y Configuración

### Requisitos Previos

- Node.js (v14 o superior)
- MongoDB (ejecutándose localmente en puerto 27017)

### Pasos de Instalación

1. **Clonar el repositorio**

```bash
git clone <URL_REPOSITORIO>
cd BACKENDPRYCT
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar MongoDB**

```bash
# En Windows (como administrador)
net start MongoDB

# O iniciar manualmente:
mongod
```

4. **Iniciar el servidor**

```bash
npm start
```

El servidor estará disponible en `http://localhost:8080`

## 📁 Estructura del Proyecto

```
BACKENDPRYCT/
├── src/
│   ├── index.js              # Archivo principal del servidor
│   ├── config/
│   │   └── mongodb.js        # Configuración de conexión a MongoDB
│   ├── models/
│   │   ├── Product.js        # Modelo de Producto
│   │   └── Cart.js           # Modelo de Carrito
│   └── routes/
│       ├── products.js       # Rutas de productos (API)
│       └── carts.js          # Rutas de carritos (API)
├── views/
│   ├── layouts/
│   │   └── main.handlebars   # Layout principal
│   ├── home.handlebars       # Página de inicio
│   ├── products.handlebars   # Listado de productos
│   ├── product-detail.handlebars # Detalles del producto
│   ├── cart.handlebars       # Vista del carrito
│   └── error.handlebars      # Página de error
├── public/                   # Archivos estáticos
├── data/                     # Datos (legacy, no se usa)
├── .env                      # Variables de entorno
├── .gitignore                # Archivos ignorados en Git
├── package.json              # Dependencias del proyecto
└── README.md                 # Este archivo
```

## 💾 Variables de Entorno

Crear archivo `.env` en la raíz del proyecto:

```env
# MongoDB Connection String
MONGO_URI=mongodb://localhost:27017/ecommerce

# Server Port
PORT=8080

# Environment
NODE_ENV=development
```

## 📦 Dependencias Principales

- **express** - Framework web
- **mongoose** - ODM para MongoDB
- **express-handlebars** - Motor de plantillas
- **socket.io** - Comunicación en tiempo real
- **dotenv** - Gestión de variables de entorno

## 🧪 Ejemplos de Uso

### Crear un Producto

```bash
POST /api/products
Content-Type: application/json

{
  "title": "Laptop",
  "description": "Gaming Laptop de alto rendimiento",
  "code": "LP001",
  "price": 1500,
  "stock": 5,
  "category": "Electronics"
}
```

### Obtener productos filtrados

```bash
GET /api/products?limit=10&page=1&query=Electronics&sort=asc
```

### Crear un Carrito

```bash
POST /api/carts
```

### Agregar producto al carrito

```bash
POST /api/carts/{cartId}/products/{productId}
Content-Type: application/json

{
  "quantity": 2
}
```

## 🔍 Búsqueda y Filtros

### Por Categoría

```
/api/products?query=Electronics
/products?query=Electronics
```

### Por Disponibilidad

```
/api/products?query=available
/api/products?query=unavailable
```

### Ordenamiento

```
/api/products?sort=asc     # Menor precio primero
/api/products?sort=desc    # Mayor precio primero
```

### Combinado

```
/products?limit=20&page=2&query=Electronics&sort=desc
```

## 📝 Notas de Desarrollo

- La lógica de negocio se mantiene igual, solo cambió la persistencia de archivos JSON a MongoDB
- Los modelos mantienen referencias entre Productos y Carritos usando ObjectIds
- Los carritos usan `.populate()` para traer los datos completos de los productos
- Todos los endpoints siguen la misma estructura y lógica que el desarrollo anterior
- El formulario de agregar productos en Socket.io ha sido reemplazado por una interfaz profesional

## ✨ Características Adicionales

- Validaciones de datos a nivel de modelo
- Manejo robusto de errores
- Interfaz responsive y moderna
- Cálculo automático de totales en carritos
- Gestión de disponibilidad de productos
- URLs de paginación reutilizables

## 🗂️ Git

Este repositorio está configurado para excluir `node_modules` mediante `.gitignore`.

```bash
# Para subir a GitHub
git add .
git commit -m "Entrega final: MongoDB + Handlebars + Carritos"
git push origin main
```

## 📧 Soporte

Para problemas o preguntas, por favor consulta la documentación de:

- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Mongoose](https://mongoosejs.com/)
- [Handlebars](https://handlebarsjs.com/)

---

**Versión:** 1.0.0  
**Última actualización:** Marzo 2026
