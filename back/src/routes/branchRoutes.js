const express = require('express');
const router = express.Router();
const {
  getBranches,
  getBranch,
  createBranch,
  updateBranch,
  deleteBranch,
} = require('../controllers/branchController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getBranches)
  .post(protect, authorize('super_admin'), createBranch);

router.route('/:id')
  .get(getBranch)
  .put(protect, authorize('super_admin', 'branch_admin'), updateBranch)
  .delete(protect, authorize('super_admin'), deleteBranch);

module.exports = router;
