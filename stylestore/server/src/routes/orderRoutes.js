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
const { protect, authorize } = require('../middleware/auth');

router.use(protect); // All order routes require authentication

router.route('/')
  .post(createOrder)
  .get(authorize('super_admin', 'branch_admin', 'warehouse_manager'), getOrders);

router.get('/my', getMyOrders);

router.route('/:id')
  .get(getOrderById);

router.patch('/:id/status', authorize('super_admin', 'branch_admin'), updateOrderStatus);
router.patch('/:id/cancel', cancelOrder);

module.exports = router;
