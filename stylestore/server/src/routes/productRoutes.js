const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getProducts)
  .post(protect, authorize('super_admin', 'branch_admin'), createProduct);

router.route('/id/:id')
  .get(protect, authorize('super_admin', 'branch_admin', 'warehouse_manager'), getProductById);

router.route('/:slug')
  .get(getProduct);

router.route('/:id')
  .put(protect, authorize('super_admin', 'branch_admin'), updateProduct)
  .delete(protect, authorize('super_admin'), deleteProduct);

module.exports = router;
