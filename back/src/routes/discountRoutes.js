const express = require('express');
const router = express.Router();
const {
  getDiscounts,
  getDiscount,
  createDiscount,
  updateDiscount,
  deleteDiscount,
} = require('../controllers/discountController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getDiscounts)
  .post(protect, authorize('super_admin'), createDiscount);

router.route('/:id')
  .get(getDiscount)
  .put(protect, authorize('super_admin'), updateDiscount)
  .delete(protect, authorize('super_admin'), deleteDiscount);

module.exports = router;
