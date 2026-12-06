const express = require('express');
const router = express.Router();
const {
  getSummary,
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  getBranchReport,
  getProductReport,
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('super_admin', 'branch_admin'));

router.get('/summary', getSummary);
router.get('/daily', getDailyReport);
router.get('/weekly', getWeeklyReport);
router.get('/monthly', getMonthlyReport);
router.get('/branches', authorize('super_admin'), getBranchReport);
router.get('/products', getProductReport);

module.exports = router;
