const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Actualizar tracking (Admin/Producer)
router.post('/:orderId/events', authenticate, authorize('admin', 'producer'), async (req, res) => {
  try {
    const { status, location, description } = req.body;
    
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    const event = {
      status,
      location,
      description,
      timestamp: new Date(),
      icon: getIconForStatus(status)
    };
    
    order.tracking.events.push(event);
    order.tracking.lastUpdated = new Date();
    await order.save();
    
    // Notificar vía WebSocket
    const io = req.app.get('io');
    io.to(`order-${order._id}`).emit('tracking-update', {
      orderId: order._id,
      event
    });
    
    res.json({ message: 'Evento agregado', event });
  } catch (error) {
    console.error('Error agregando evento:', error);
    res.status(500).json({ message: 'Error al agregar evento' });
  }
});

// Simular tracking (para desarrollo)
router.post('/:orderId/simulate', authenticate, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    
    // Simular eventos de tracking
    const events = [
      { status: 'Recibido en centro de distribución', location: 'Bogotá, Colombia', description: 'Tu paquete ha sido recibido' },
      { status: 'En tránsito', location: 'Centro de Bogotá', description: 'El paquete está en camino' },
      { status: 'En camino a entrega', location: 'Tu zona', description: 'El repartidor está cerca' },
      { status: 'Entregado', location: 'Dirección de entrega', description: 'Paquete entregado exitosamente' }
    ];
    
    // Agregar evento aleatorio
    const randomEvent = events[Math.floor(Math.random() * events.length)];
    randomEvent.timestamp = new Date();
    randomEvent.icon = getIconForStatus(randomEvent.status);
    
    order.tracking.events.push(randomEvent);
    order.tracking.lastUpdated = new Date();
    await order.save();
    
    res.json({ message: 'Evento simulado agregado', event: randomEvent });
  } catch (error) {
    res.status(500).json({ message: 'Error al simular tracking' });
  }
});

function getIconForStatus(status) {
  const icons = {
    'Recibido': 'package',
    'En tránsito': 'truck',
    'En camino a entrega': 'map-pin',
    'Entregado': 'check-circle',
    'Pendiente': 'clock',
    'En producción': 'tool',
    'Enviado': 'send'
  };
  
  for (const key in icons) {
    if (status.includes(key)) return icons[key];
  }
  return 'package';
}

module.exports = router;
