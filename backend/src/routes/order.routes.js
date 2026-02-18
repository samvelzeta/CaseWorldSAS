const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Tracking público
router.get('/tracking/:orderNumber', orderController.getOrderByNumber);

// Rutas protegidas (cliente)
router.use(authenticate);

router.post('/', orderController.createOrder);
router.get('/my-orders', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);
router.post('/:id/cancel', orderController.cancelOrder);
router.post('/:id/approve-design', orderController.approveDesign);

// Rutas Admin/Producer
router.get('/', authorize('admin', 'producer'), orderController.getAllOrders);
router.put('/:id/status', authorize('admin', 'producer'), orderController.updateStatus);
router.put('/:id/assign', authorize('admin'), orderController.assignProducer);

module.exports = router;
