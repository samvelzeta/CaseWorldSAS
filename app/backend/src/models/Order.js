const mongoose = require('mongoose');

const trackingEventSchema = new mongoose.Schema({
  status: String,
  location: String,
  timestamp: { type: Date, default: Date.now },
  description: String,
  icon: String
});

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  variant: {
    color: String,
    sku: String
  },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  customization: {
    image: String,
    text: String,
    font: String,
    textColor: String,
    designJson: mongoose.Schema.Types.Mixed
  },
  subtotal: Number
});

const orderSchema = new mongoose.Schema({
  orderNumber: { 
    type: String, 
    unique: true,
    required: true 
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  
  shippingAddress: {
    firstName: String,
    lastName: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    phone: String
  },
  
  billingAddress: {
    firstName: String,
    lastName: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  
  paymentMethod: {
    type: { type: String, enum: ['card', 'paypal', 'transfer', 'cash'] },
    last4: String,
    brand: String
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'processing', 'paid', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  
  stripePaymentIntentId: String,
  
  orderStatus: {
    type: String,
    enum: [
      'pending',           // Pedido recibido
      'validation',        // Validando datos
      'design',            // En diseño
      'approval',          // Esperando aprobación del cliente
      'production',        // En producción
      'packing',           // Empacando
      'shipped',           // Enviado
      'in_transit',        // En tránsito
      'out_for_delivery',  // En camino a entrega
      'delivered',         // Entregado
      'completed',         // Completado
      'cancelled',         // Cancelado
      'refunded'           // Reembolsado
    ],
    default: 'pending'
  },
  
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  
  tracking: {
    carrier: String,
    carrierCode: String,
    trackingNumber: String,
    trackingUrl: String,
    estimatedDelivery: Date,
    events: [trackingEventSchema],
    lastUpdated: Date
  },
  
  assignedProducer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  designApproved: { type: Boolean, default: false },
  designApprovedAt: Date,
  
  subtotal: { type: Number, required: true },
  shippingCost: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  couponCode: String,
  total: { type: Number, required: true },
  
  notes: String,
  internalNotes: String,
  
  invoiceUrl: String,
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  paidAt: Date,
  shippedAt: Date,
  deliveredAt: Date,
  completedAt: Date
});

// Generar número de orden antes de guardar
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 900000) + 100000;
    this.orderNumber = `CW-${year}-${random}`;
  }
  next();
});

// Middleware para actualizar updatedAt
orderSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Método para agregar evento de tracking
orderSchema.methods.addTrackingEvent = async function(event) {
  this.tracking.events.push(event);
  this.tracking.lastUpdated = new Date();
  return this.save();
};

// Método para cambiar estado
orderSchema.methods.changeStatus = async function(newStatus, note, changedBy) {
  this.orderStatus = newStatus;
  this.statusHistory.push({
    status: newStatus,
    note,
    changedBy
  });
  
  // Actualizar timestamps específicos
  if (newStatus === 'paid') this.paidAt = new Date();
  if (newStatus === 'shipped') this.shippedAt = new Date();
  if (newStatus === 'delivered') this.deliveredAt = new Date();
  if (newStatus === 'completed') this.completedAt = new Date();
  
  return this.save();
};

module.exports = mongoose.model('Order', orderSchema);
