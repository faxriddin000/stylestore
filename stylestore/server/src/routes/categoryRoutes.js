const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getCategories)
  .post(protect, authorize('super_admin'), createCategory);

router.route('/:slug')
  .get(getCategory);

router.route('/:id')
  .put(protect, authorize('super_admin'), updateCategory)
  .delete(protect, authorize('super_admin'), deleteCategory);

module.exports = router;
