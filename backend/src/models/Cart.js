const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  variant: {
    color: String,
    sku: String
  },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  customization: {
    image: String,
    text: String,
    font: String,
    textColor: String,
    designJson: mongoose.Schema.Types.Mixed
  },
  addedAt: { type: Date, default: Date.now }
});

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [cartItemSchema],
  coupon: {
    code: String,
    discount: Number,
    type: { type: String, enum: ['percentage', 'fixed'] }
  },
  lastActivity: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

// Actualizar lastActivity en cada modificación
cartSchema.pre('save', function(next) {
  this.lastActivity = new Date();
  next();
});

// Método para calcular totales
cartSchema.methods.calculateTotals = function() {
  let subtotal = 0;
  let itemCount = 0;
  
  this.items.forEach(item => {
    subtotal += item.product.price * item.quantity;
    itemCount += item.quantity;
  });
  
  let discount = 0;
  if (this.coupon) {
    if (this.coupon.type === 'percentage') {
      discount = subtotal * (this.coupon.discount / 100);
    } else {
      discount = this.coupon.discount;
    }
  }
  
  return {
    subtotal,
    discount,
    total: subtotal - discount,
    itemCount
  };
};

module.exports = mongoose.model('Cart', cartSchema);
