const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  color: String,
  colorCode: String,
  stock: { type: Number, default: 0 },
  sku: String,
  priceModifier: { type: Number, default: 0 }
});

const customizationSchema = new mongoose.Schema({
  allowImage: { type: Boolean, default: true },
  allowText: { type: Boolean, default: true },
  maxTextLength: { type: Number, default: 50 },
  availableFonts: [String],
  availableColors: [String],
  printArea: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    width: { type: Number, default: 100 },
    height: { type: Number, default: 100 }
  }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  shortDescription: String,
  price: { type: Number, required: true },
  comparePrice: Number,
  category: {
    type: String,
    enum: ['silicona', 'rigida', 'transparente', 'magnetica', 'con-soporte'],
    required: true
  },
  brand: {
    type: String,
    enum: ['apple', 'samsung', 'xiaomi', 'huawei', 'oppo', 'motorola', 'otros'],
    required: true
  },
  compatibleModels: [{
    model: String,
    screenSize: String
  }],
  images: [{
    url: String,
    alt: String,
    isMain: { type: Boolean, default: false }
  }],
  variants: [variantSchema],
  isCustomizable: { type: Boolean, default: true },
  customizationOptions: customizationSchema,
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: Number,
    comment: String,
    images: [String],
    createdAt: { type: Date, default: Date.now }
  }],
  tags: [String],
  seo: {
    title: String,
    description: String,
    keywords: [String]
  },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  salesCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Índices para búsqueda
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ brand: 1, category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });

module.exports = mongoose.model('Product', productSchema);
