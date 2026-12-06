const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { protect, authorize, optionalProtect } = require('../middleware/auth');

router.route('/')
  .post(optionalProtect, createOrder)
  .get(protect, authorize('super_admin', 'branch_admin', 'warehouse_manager'), getOrders);

router.get('/my', protect, getMyOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.patch('/:id/status', protect, authorize('super_admin', 'branch_admin'), updateOrderStatus);
router.patch('/:id/cancel', protect, cancelOrder);

module.exports = router;
