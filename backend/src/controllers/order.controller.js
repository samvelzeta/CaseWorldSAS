const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { sendEmail } = require('../services/email.service');

// Crear orden desde el carrito
exports.createOrder = async (req, res) => {
  try {
    const { 
      shippingAddress, 
      billingAddress, 
      paymentMethod,
      notes 
    } = req.body;
    
    // Obtener carrito
    const cart = await Cart.findOne({ user: req.userId })
      .populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'El carrito está vacío' });
    }
    
    // Calcular totales
    const totals = cart.calculateTotals();
    
    // Crear items de la orden
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      variant: item.variant,
      quantity: item.quantity,
      price: item.product.price,
      customization: item.customization,
      subtotal: item.product.price * item.quantity
    }));
    
    // Crear orden
    const order = new Order({
      user: req.userId,
      items: orderItems,
      shippingAddress,
      billingAddress,
      paymentMethod,
      notes,
      subtotal: totals.subtotal,
      shippingCost: 15000, // Valor fijo por ahora
      tax: Math.round(totals.subtotal * 0.19),
      discount: totals.discount,
      couponCode: cart.coupon?.code,
      total: totals.subtotal + 15000 + Math.round(totals.subtotal * 0.19) - totals.discount
    });
    
    await order.save();
    
    // Vaciar carrito
    await Cart.findByIdAndDelete(cart._id);
    
    // Enviar email de confirmación
    const user = await User.findById(req.userId);
    await sendEmail({
      to: user.email,
      template: 'order-confirmation',
      data: {
        firstName: user.firstName,
        orderNumber: order.orderNumber,
        total: order.total,
        status: order.orderStatus,
        trackingUrl: `${process.env.FRONTEND_URL}/tracking/${order.orderNumber}`
      }
    });
    
    res.status(201).json({
      message: 'Pedido creado exitosamente',
      order: await Order.findById(order._id)
        .populate('items.product', 'name images')
    });
  } catch (error) {
    console.error('Error creando orden:', error);
    res.status(500).json({ message: 'Error al crear pedido' });
  }
};

// Obtener órdenes del usuario
exports.getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = { user: req.userId };
    if (status) query.orderStatus = status;
    
    const orders = await Order.find(query)
      .populate('items.product', 'name images')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await Order.countDocuments(query);
    
    res.json({
      orders,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener pedidos' });
  }
};

// Obtener una orden por ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId
    }).populate('items.product', 'name images customizationOptions');
    
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener pedido' });
  }
};

// Obtener orden por número (para tracking público)
exports.getOrderByNumber = async (req, res) => {
  try {
    const order = await Order.findOne({
      orderNumber: req.params.orderNumber
    }).populate('items.product', 'name images');
    
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    // Solo devolver información pública
    res.json({
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      createdAt: order.createdAt,
      tracking: order.tracking,
      items: order.items.map(item => ({
        name: item.product.name,
        image: item.product.images[0]?.url,
        quantity: item.quantity
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener pedido' });
  }
};

// Cancelar orden
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    // Solo permitir cancelar si está en ciertos estados
    const cancellableStatuses = ['pending', 'validation', 'design', 'approval'];
    if (!cancellableStatuses.includes(order.orderStatus)) {
      return res.status(400).json({ 
        message: 'No se puede cancelar este pedido en su estado actual' 
      });
    }
    
    await order.changeStatus('cancelled', 'Cancelado por el cliente', req.userId);
    
    res.json({ message: 'Pedido cancelado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al cancelar pedido' });
  }
};

// Aprobar diseño (cliente)
exports.approveDesign = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    if (order.orderStatus !== 'approval') {
      return res.status(400).json({ message: 'El pedido no está esperando aprobación' });
    }
    
    order.designApproved = true;
    order.designApprovedAt = new Date();
    await order.changeStatus('production', 'Diseño aprobado por el cliente', req.userId);
    
    res.json({ message: 'Diseño aprobado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al aprobar diseño' });
  }
};

// ==================== ADMIN/PRODUCER ====================

// Obtener todas las órdenes (Admin)
exports.getAllOrders = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      producer,
      search 
    } = req.query;
    
    const query = {};
    if (status) query.orderStatus = status;
    if (producer) query.assignedProducer = producer;
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.firstName': { $regex: search, $options: 'i' } },
        { 'shippingAddress.lastName': { $regex: search, $options: 'i' } }
      ];
    }
    
    const orders = await Order.find(query)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name')
      .populate('assignedProducer', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await Order.countDocuments(query);
    
    res.json({
      orders,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener pedidos' });
  }
};

// Actualizar estado de orden (Admin/Producer)
exports.updateStatus = async (req, res) => {
  try {
    const { status, note, trackingInfo } = req.body;
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    // Actualizar tracking si se proporciona
    if (trackingInfo) {
      order.tracking = { ...order.tracking, ...trackingInfo };
    }
    
    // Cambiar estado
    await order.changeStatus(status, note, req.userId);
    
    // Notificar al cliente vía WebSocket
    const io = req.app.get('io');
    io.to(`order-${order._id}`).emit('order-update', {
      orderId: order._id,
      status,
      note,
      timestamp: new Date()
    });
    
    // Enviar email de notificación
    const user = await User.findById(order.user);
    await sendEmail({
      to: user.email,
      template: 'order-status',
      data: {
        firstName: user.firstName,
        orderNumber: order.orderNumber,
        status: getStatusLabel(status),
        message: note,
        trackingUrl: `${process.env.FRONTEND_URL}/tracking/${order.orderNumber}`
      }
    });
    
    res.json({ message: 'Estado actualizado', order });
  } catch (error) {
    console.error('Error actualizando estado:', error);
    res.status(500).json({ message: 'Error al actualizar estado' });
  }
};

// Asignar productor
exports.assignProducer = async (req, res) => {
  try {
    const { producerId } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { assignedProducer: producerId },
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error al asignar productor' });
  }
};

// Helper para traducir estados
function getStatusLabel(status) {
  const labels = {
    'pending': 'Pendiente',
    'validation': 'En validación',
    'design': 'En diseño',
    'approval': 'Esperando aprobación',
    'production': 'En producción',
    'packing': 'Empacando',
    'shipped': 'Enviado',
    'in_transit': 'En tránsito',
    'out_for_delivery': 'En camino a entrega',
    'delivered': 'Entregado',
    'completed': 'Completado',
    'cancelled': 'Cancelado'
  };
  return labels[status] || status;
}

const User = require('../models/User');
