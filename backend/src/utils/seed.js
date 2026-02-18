const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/caseworld';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Conectado a MongoDB');
    
    // Limpiar datos existentes
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('Datos anteriores eliminados');
    
    // Crear usuarios
    const adminPassword = await bcrypt.hash('admin123', 12);
    const customerPassword = await bcrypt.hash('customer123', 12);
    const producerPassword = await bcrypt.hash('producer123', 12);
    
    const users = await User.insertMany([
      {
        email: 'admin@caseworld.com',
        password: adminPassword,
        firstName: 'Admin',
        lastName: 'CaseWorld',
        phone: '3000000000',
        role: 'admin',
        isVerified: true
      },
      {
        email: 'cliente@ejemplo.com',
        password: customerPassword,
        firstName: 'Juan',
        lastName: 'Pérez',
        phone: '3111111111',
        role: 'customer',
        isVerified: true
      },
      {
        email: 'productor@caseworld.com',
        password: producerPassword,
        firstName: 'Carlos',
        lastName: 'Productor',
        phone: '3222222222',
        role: 'producer',
        isVerified: true
      }
    ]);
    
    console.log('Usuarios creados:', users.length);
    
    // Crear productos
    const products = await Product.insertMany([
      {
        name: 'Funda Silicona iPhone 15 Pro',
        description: 'Funda de silicona premium para iPhone 15 Pro. Protección completa con acabado suave al tacto.',
        shortDescription: 'Silicona premium para iPhone 15 Pro',
        price: 45000,
        comparePrice: 55000,
        category: 'silicona',
        brand: 'apple',
        compatibleModels: [
          { model: 'iPhone 15 Pro', screenSize: '6.1"' }
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=500', alt: 'Funda iPhone 15 Pro', isMain: true }
        ],
        variants: [
          { color: 'Negro', colorCode: '#000000', stock: 50, sku: 'IP15P-SIL-BLK' },
          { color: 'Azul', colorCode: '#0066CC', stock: 30, sku: 'IP15P-SIL-BLU' },
          { color: 'Rosa', colorCode: '#FFB6C1', stock: 25, sku: 'IP15P-SIL-PNK' }
        ],
        isCustomizable: true,
        customizationOptions: {
          allowImage: true,
          allowText: true,
          maxTextLength: 30,
          availableFonts: ['Arial', 'Helvetica', 'Times New Roman'],
          availableColors: ['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF']
        },
        tags: ['iphone', 'silicona', 'premium'],
        isActive: true,
        isFeatured: true
      },
      {
        name: 'Funda Rígida Samsung S24 Ultra',
        description: 'Funda rígida de policarbonato para Samsung Galaxy S24 Ultra. Máxima protección contra golpes.',
        shortDescription: 'Protección rígida para S24 Ultra',
        price: 38000,
        category: 'rigida',
        brand: 'samsung',
        compatibleModels: [
          { model: 'Galaxy S24 Ultra', screenSize: '6.8"' }
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500', alt: 'Funda S24 Ultra', isMain: true }
        ],
        variants: [
          { color: 'Negro', colorCode: '#000000', stock: 40, sku: 'S24U-RIG-BLK' },
          { color: 'Transparente', colorCode: '#FFFFFF', stock: 35, sku: 'S24U-RIG-CLR' }
        ],
        isCustomizable: true,
        customizationOptions: {
          allowImage: true,
          allowText: true,
          maxTextLength: 40,
          availableFonts: ['Arial', 'Roboto', 'Open Sans'],
          availableColors: ['#000000', '#FFFFFF', '#FFD700']
        },
        tags: ['samsung', 'rigida', 'protector'],
        isActive: true,
        isFeatured: true
      },
      {
        name: 'Funda Transparente Xiaomi 14',
        description: 'Funda transparente anti-amarrillo para Xiaomi 14. Muestra el diseño de tu teléfono.',
        shortDescription: 'Transparente para Xiaomi 14',
        price: 25000,
        category: 'transparente',
        brand: 'xiaomi',
        compatibleModels: [
          { model: 'Xiaomi 14', screenSize: '6.36"' }
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500', alt: 'Funda Xiaomi 14', isMain: true }
        ],
        variants: [
          { color: 'Transparente', colorCode: '#FFFFFF', stock: 60, sku: 'XM14-TRP-CLR' }
        ],
        isCustomizable: true,
        customizationOptions: {
          allowImage: true,
          allowText: true,
          maxTextLength: 25,
          availableFonts: ['Arial', 'Montserrat'],
          availableColors: ['#000000', '#FF6600']
        },
        tags: ['xiaomi', 'transparente'],
        isActive: true
      },
      {
        name: 'Funda Magnética iPhone 14',
        description: 'Funda con MagSafe integrado para iPhone 14. Compatible con todos los accesorios magnéticos.',
        shortDescription: 'Con MagSafe para iPhone 14',
        price: 55000,
        comparePrice: 65000,
        category: 'magnetica',
        brand: 'apple',
        compatibleModels: [
          { model: 'iPhone 14', screenSize: '6.1"' },
          { model: 'iPhone 14 Plus', screenSize: '6.7"' }
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500', alt: 'Funda iPhone 14', isMain: true }
        ],
        variants: [
          { color: 'Negro', colorCode: '#000000', stock: 20, sku: 'IP14-MAG-BLK' },
          { color: 'Azul Marino', colorCode: '#000080', stock: 15, sku: 'IP14-MAG-NVY' }
        ],
        isCustomizable: true,
        customizationOptions: {
          allowImage: true,
          allowText: true,
          maxTextLength: 20,
          availableFonts: ['Arial', 'Helvetica'],
          availableColors: ['#FFFFFF', '#C0C0C0']
        },
        tags: ['iphone', 'magsafe', 'premium'],
        isActive: true,
        isFeatured: true
      },
      {
        name: 'Funda con Soporte Samsung A54',
        description: 'Funda con soporte integrado para Samsung Galaxy A54. Perfecta para ver videos.',
        shortDescription: 'Con soporte para A54',
        price: 32000,
        category: 'con-soporte',
        brand: 'samsung',
        compatibleModels: [
          { model: 'Galaxy A54', screenSize: '6.4"' }
        ],
        images: [
          { url: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=500', alt: 'Funda A54', isMain: true }
        ],
        variants: [
          { color: 'Negro', colorCode: '#000000', stock: 45, sku: 'A54-SOP-BLK' },
          { color: 'Verde', colorCode: '#228B22', stock: 30, sku: 'A54-SOP-GRN' }
        ],
        isCustomizable: true,
        customizationOptions: {
          allowImage: true,
          allowText: true,
          maxTextLength: 35,
          availableFonts: ['Arial', 'Roboto'],
          availableColors: ['#000000', '#FFFFFF']
        },
        tags: ['samsung', 'soporte', 'a54'],
        isActive: true
      }
    ]);
    
    console.log('Productos creados:', products.length);
    console.log('\n=== DATOS DE PRUEBA ===');
    console.log('Admin: admin@caseworld.com / admin123');
    console.log('Cliente: cliente@ejemplo.com / customer123');
    console.log('Productor: productor@caseworld.com / producer123');
    console.log('======================\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Error en seed:', error);
    process.exit(1);
  }
};

seedData();
