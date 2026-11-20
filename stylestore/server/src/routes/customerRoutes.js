const express = require('express');
const router = express.Router();
const {
  getCustomers,
  getCustomerById,
  updateCustomer,
} = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('super_admin', 'branch_admin'));

router.get('/', getCustomers);
router.route('/:id')
  .get(getCustomerById)
  .put(authorize('super_admin'), updateCustomer);

module.exports = router;
