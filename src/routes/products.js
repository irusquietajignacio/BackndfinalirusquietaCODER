import express from "express";
import Product from "../models/Product.js";

const router = express.Router();

/**
 * GET /api/products
 * Obtiene productos con filtros, paginación, búsqueda y ordenamiento
 *
 * Query params:
 * - limit: Número de productos por página (default: 10)
 * - page: Página actual (default: 1)
 * - query: Filtro por categoría o disponibilidad
 * - sort: Ordenamiento por precio (asc/desc)
 */
router.get("/", async (req, res) => {
  try {
    const { limit = 10, page = 1, query, sort } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Construir filtro dinámico
    let filter = {};
    if (query) {
      // Buscar por categoría o disponibilidad
      if (query.toLowerCase() === "available") {
        filter.stock = { $gt: 0 };
      } else if (query.toLowerCase() === "unavailable") {
        filter.stock = { $lte: 0 };
      } else {
        // Buscar por categoría (case-insensitive)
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

    // Construir URLs
    const prevLink =
      pageNum > 1
        ? `/api/products?limit=${limitNum}&page=${pageNum - 1}&query=${query || ""}&sort=${sort || ""}`
        : null;
    const nextLink =
      pageNum < totalPages
        ? `/api/products?limit=${limitNum}&page=${pageNum + 1}&query=${query || ""}&sort=${sort || ""}`
        : null;

    res.json({
      status: "success",
      payload: products,
      totalPages,
      prevPage: pageNum > 1 ? pageNum - 1 : null,
      nextPage: pageNum < totalPages ? pageNum + 1 : null,
      page: pageNum,
      hasPrevPage: pageNum > 1,
      hasNextPage: pageNum < totalPages,
      prevLink,
      nextLink,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * GET /api/products/:pid
 * Obtiene un producto por ID
 */
router.get("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await Product.findById(pid);

    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: product,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * POST /api/products
 * Crea un nuevo producto
 */
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      code,
      price,
      stock,
      category,
      status,
      thumbnails,
    } = req.body;

    // Validar campos requeridos
    if (!title || !description || !code || !price || !stock || !category) {
      return res.status(400).json({
        status: "error",
        message: "Faltan campos requeridos",
      });
    }

    // Verificar si el código ya existe
    const existingProduct = await Product.findOne({ code });
    if (existingProduct) {
      return res.status(400).json({
        status: "error",
        message: `El código ${code} ya existe`,
      });
    }

    // Crear producto
    const newProduct = await Product.create({
      title,
      description,
      code,
      price,
      stock,
      category,
      status: status !== undefined ? status : true,
      thumbnails: thumbnails || [],
    });

    res.status(201).json({
      status: "success",
      payload: newProduct,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * PUT /api/products/:pid
 * Actualiza un producto por ID
 */
router.put("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const updateData = req.body;

    // No permitir actualizar el _id
    delete updateData._id;

    const updatedProduct = await Product.findByIdAndUpdate(pid, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * DELETE /api/products/:pid
 * Elimina un producto por ID
 */
router.delete("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;

    const deletedProduct = await Product.findByIdAndDelete(pid);

    if (!deletedProduct) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    res.json({
      status: "success",
      message: `Producto ${pid} eliminado`,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

export default router;
