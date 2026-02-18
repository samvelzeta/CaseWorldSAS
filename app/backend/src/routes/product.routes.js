const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Rutas públicas
router.get('/', productController.getProducts);
router.get('/filters', productController.getFilters);
router.get('/featured', productController.getFeaturedProducts);
router.get('/:id', productController.getProductById);

// Rutas protegidas (Admin)
router.post('/', authenticate, authorize('admin'), productController.createProduct);
router.put('/:id', authenticate, authorize('admin'), productController.updateProduct);
router.delete('/:id', authenticate, authorize('admin'), productController.deleteProduct);

// Reviews
router.post('/:id/reviews', authenticate, productController.addReview);

module.exports = router;
