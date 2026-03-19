import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const router = express.Router();

/**
 * POST /api/carts
 * Crea un nuevo carrito vacío
 */
router.post("/", async (req, res) => {
  try {
    const newCart = await Cart.create({ products: [] });
    res.status(201).json({
      status: "success",
      payload: newCart,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * GET /api/carts/:cid
 * Obtiene un carrito con todos sus productos populados
 */
router.get("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await Cart.findById(cid).populate("products.product");

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: cart,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * POST /api/carts/:cid/products/:pid
 * Agrega un producto al carrito o incrementa su cantidad
 */
router.post("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity = 1 } = req.body;

    // Validar que el producto existe
    const product = await Product.findById(pid);
    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    // Obtener el carrito
    let cart = await Cart.findById(cid);
    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    // Buscar si el producto ya existe en el carrito
    const existingProduct = cart.products.find(
      (p) => p.product.toString() === pid,
    );

    if (existingProduct) {
      // Incrementar cantidad si ya existe
      existingProduct.quantity += parseInt(quantity) || 1;
    } else {
      // Agregar nuevo producto al carrito
      cart.products.push({
        product: pid,
        quantity: parseInt(quantity) || 1,
      });
    }

    cart = await cart.save();
    cart = await cart.populate("products.product");

    res.json({
      status: "success",
      payload: cart,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * DELETE /api/carts/:cid/products/:pid
 * Elimina un producto específico del carrito
 */
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const cart = await Cart.findById(cid);
    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    // Eliminar el producto del carrito
    cart.products = cart.products.filter((p) => p.product.toString() !== pid);
    await cart.save();

    res.json({
      status: "success",
      message: `Producto ${pid} eliminado del carrito`,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * PUT /api/carts/:cid/products/:pid
 * Actualiza la cantidad de un producto específico en el carrito
 */
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        status: "error",
        message: "La cantidad debe ser mayor a 0",
      });
    }

    const cart = await Cart.findById(cid).populate("products.product");
    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    const product = cart.products.find((p) => p.product._id.toString() === pid);
    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado en el carrito",
      });
    }

    product.quantity = parseInt(quantity);
    await cart.save();

    res.json({
      status: "success",
      payload: cart,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * DELETE /api/carts/:cid
 * Vacía completamente el carrito
 */
router.delete("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;

    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products: [] },
      { new: true },
    );

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      message: "Carrito vaciado",
      payload: cart,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

/**
 * PUT /api/carts/:cid
 * Actualiza todos los productos del carrito
 */
router.put("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const { products } = req.body;

    if (!Array.isArray(products)) {
      return res.status(400).json({
        status: "error",
        message: "El body debe contener un array de productos",
      });
    }

    // Validar que todos los productos existan
    for (const item of products) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({
          status: "error",
          message: `Producto ${item.product} no encontrado`,
        });
      }
    }

    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products },
      { new: true },
    ).populate("products.product");

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    res.json({
      status: "success",
      payload: cart,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
});

export default router;
