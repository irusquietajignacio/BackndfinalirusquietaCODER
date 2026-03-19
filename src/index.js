import "dotenv/config";
import express from "express";
import exphbs from "express-handlebars";
import { Server } from "socket.io";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/mongodb.js";
import Product from "./models/Product.js";
import Cart from "./models/Cart.js";
import productsRouter from "./routes/products.js";
import cartsRouter from "./routes/carts.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

// Crear servidor HTTP para Socket.io
const server = http.createServer(app);
const io = new Server(server);

// Configurar Handlebars
app.engine("handlebars", exphbs.engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "../views"));

// Archivos estáticos (public)
app.use(express.static(path.join(__dirname, "../public")));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas API
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// RUTAS DE VISTAS (NO-API)
// Ruta para la vista home
app.get("/", (req, res) => {
  res.render("home", { title: "Inicio" });
});

// Ruta para listar productos con paginación
app.get("/products", async (req, res) => {
  try {
    const { limit = 10, page = 1, query, sort } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Construir filtro dinámico
    let filter = {};
    if (query) {
      if (query.toLowerCase() === "available") {
        filter.stock = { $gt: 0 };
      } else if (query.toLowerCase() === "unavailable") {
        filter.stock = { $lte: 0 };
      } else {
        filter.category = { $regex: query, $options: "i" };
      }
    }

    // Construir ordenamiento
    let sortObj = {};
    if (sort) {
      if (sort.toLowerCase() === "asc") {
        sortObj.price = 1;
      } else if (sort.toLowerCase() === "desc") {
        sortObj.price = -1;
      }
    }

    // Contar total de documentos
    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / limitNum);

    // Obtener productos
    const products = await Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Construir URLs de paginación
    const baseUrl = `/products?limit=${limitNum}`;
    const queryStr = query ? `&query=${query}` : "";
    const sortStr = sort ? `&sort=${sort}` : "";

    const prevLink =
      pageNum > 1
        ? `${baseUrl}&page=${pageNum - 1}${queryStr}${sortStr}`
        : null;
    const nextLink =
      pageNum < totalPages
        ? `${baseUrl}&page=${pageNum + 1}${queryStr}${sortStr}`
        : null;

    res.render("products", {
      products,
      totalPages,
      prevPage: pageNum > 1 ? pageNum - 1 : null,
      nextPage: pageNum < totalPages ? pageNum + 1 : null,
      page: pageNum,
      hasPrevPage: pageNum > 1,
      hasNextPage: pageNum < totalPages,
      prevLink,
      nextLink,
      title: "Productos",
    });
  } catch (error) {
    res.status(500).render("error", {
      message: "Error al obtener productos",
      error: error.message,
    });
  }
});

// Ruta para detalle de un producto
app.get("/products/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await Product.findById(pid);

    if (!product) {
      return res.status(404).render("error", {
        message: "Producto no encontrado",
      });
    }

    res.render("product-detail", {
      product,
      title: product.title,
    });
  } catch (error) {
    res.status(500).render("error", {
      message: "Error al obtener producto",
      error: error.message,
    });
  }
});

// Ruta para visualizar un carrito
app.get("/carts/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await Cart.findById(cid).populate("products.product");

    if (!cart) {
      return res.status(404).render("error", {
        message: "Carrito no encontrado",
      });
    }

    // Calcular total del carrito
    let total = 0;
    if (cart.products && cart.products.length > 0) {
      total = cart.products.reduce((sum, item) => {
        return sum + item.product.price * item.quantity;
      }, 0);
    }

    res.render("cart", {
      cart,
      cartId: cid,
      total: total.toFixed(2),
      title: "Mi Carrito",
    });
  } catch (error) {
    res.status(500).render("error", {
      message: "Error al obtener carrito",
      error: error.message,
    });
  }
});

// Socket.io - Eventos en tiempo real (para agregar productos en tiempo real si es necesario)
io.on("connection", (socket) => {
  console.log("Usuario conectado:", socket.id);

  socket.on("disconnect", () => {
    console.log("Usuario desconectado:", socket.id);
  });
});

// Ruta raíz API
app.get("/api", (req, res) => {
  res.json({ message: "Bienvenido a la API de productos y carritos" });
});

// Iniciar servidor
server.listen(PORT, async () => {
  // Conectar a MongoDB
  await connectDB();

  console.log(`Servidor escuchando en puerto ${PORT}`);
  console.log(`http://localhost:${PORT}`);
});
