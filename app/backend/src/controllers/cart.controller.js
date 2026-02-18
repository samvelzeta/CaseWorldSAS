const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Obtener carrito del usuario
exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.userId })
      .populate('items.product', 'name price images isCustomizable');
    
    if (!cart) {
      cart = new Cart({ user: req.userId, items: [] });
      await cart.save();
    }
    
    const totals = cart.calculateTotals();
    
    res.json({
      items: cart.items,
      coupon: cart.coupon,
      ...totals
    });
  } catch (error) {
    console.error('Error obteniendo carrito:', error);
    res.status(500).json({ message: 'Error al obtener carrito' });
  }
};

// Agregar item al carrito
exports.addToCart = async (req, res) => {
  try {
    const { productId, variant, quantity = 1, customization } = req.body;
    
    // Verificar producto
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    
    // Verificar stock
    const productVariant = product.variants.find(v => v.color === variant?.color);
    if (productVariant && productVariant.stock < quantity) {
      return res.status(400).json({ message: 'Stock insuficiente' });
    }
    
    let cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      cart = new Cart({ user: req.userId, items: [] });
    }
    
    // Verificar si el item ya existe
    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId && 
              item.variant?.color === variant?.color
    );
    
    if (existingItemIndex > -1) {
      // Actualizar cantidad
      cart.items[existingItemIndex].quantity += quantity;
      if (customization) {
        cart.items[existingItemIndex].customization = customization;
      }
    } else {
      // Agregar nuevo item
      cart.items.push({
        product: productId,
        variant,
        quantity,
        customization
      });
    }
    
    await cart.save();
    
    // Popular y devolver
    await cart.populate('items.product', 'name price images isCustomizable');
    const totals = cart.calculateTotals();
    
    res.json({
      items: cart.items,
      coupon: cart.coupon,
      ...totals
    });
  } catch (error) {
    console.error('Error agregando al carrito:', error);
    res.status(500).json({ message: 'Error al agregar al carrito' });
  }
};

// Actualizar cantidad
exports.updateQuantity = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    
    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      return res.status(404).json({ message: 'Carrito no encontrado' });
    }
    
    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }
    
    if (quantity <= 0) {
      item.remove();
    } else {
      item.quantity = quantity;
    }
    
    await cart.save();
    await cart.populate('items.product', 'name price images isCustomizable');
    const totals = cart.calculateTotals();
    
    res.json({
      items: cart.items,
      coupon: cart.coupon,
      ...totals
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar cantidad' });
  }
};

// Eliminar item del carrito
exports.removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      return res.status(404).json({ message: 'Carrito no encontrado' });
    }
    
    cart.items = cart.items.filter(item => item._id.toString() !== itemId);
    await cart.save();
    
    await cart.populate('items.product', 'name price images isCustomizable');
    const totals = cart.calculateTotals();
    
    res.json({
      items: cart.items,
      coupon: cart.coupon,
      ...totals
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar item' });
  }
};

// Aplicar cupón
exports.applyCoupon = async (req, res) => {
  try {
    const { code } = req.body;
    
    // Aquí iría la lógica de validación de cupón
    // Por ahora simulamos
    const coupons = {
      'BIENVENIDO': { discount: 10, type: 'percentage' },
      'CASE20': { discount: 20, type: 'percentage' },
      'DESCUENTO50': { discount: 50000, type: 'fixed' }
    };
    
    const coupon = coupons[code.toUpperCase()];
    if (!coupon) {
      return res.status(400).json({ message: 'Cupón inválido' });
    }
    
    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      return res.status(404).json({ message: 'Carrito no encontrado' });
    }
    
    cart.coupon = { code: code.toUpperCase(), ...coupon };
    await cart.save();
    
    const totals = cart.calculateTotals();
    
    res.json({
      items: cart.items,
      coupon: cart.coupon,
      ...totals
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al aplicar cupón' });
  }
};

// Vaciar carrito
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.userId });
    if (cart) {
      cart.items = [];
      cart.coupon = undefined;
      await cart.save();
    }
    
    res.json({ items: [], subtotal: 0, discount: 0, total: 0, itemCount: 0 });
  } catch (error) {
    res.status(500).json({ message: 'Error al vaciar carrito' });
  }
};
