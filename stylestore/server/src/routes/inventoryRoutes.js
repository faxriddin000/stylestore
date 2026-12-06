const express = require('express');
const router = express.Router();
const {
  getInventory,
  stockIn,
  stockOut,
  getInventoryLogs,
} = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('super_admin', 'branch_admin', 'warehouse_manager'));

router.get('/', getInventory);
router.post('/stock-in', stockIn);
router.post('/stock-out', stockOut);
router.get('/logs', getInventoryLogs);

module.exports = router;
