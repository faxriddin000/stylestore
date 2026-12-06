const Branch = require('../models/Branch');
const Inventory = require('../models/Inventory');

// @desc    Get all branches
// @route   GET /api/branches
// @access  Public
exports.getBranches = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.active !== 'all') {
      filter.isActive = true;
    }

    const branches = await Branch.find(filter)
      .populate('managerId', 'firstName lastName email phone')
      .sort({ name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      count: branches.length,
      data: branches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single branch by ID
// @route   GET /api/branches/:id
// @access  Public
exports.getBranch = async (req, res, next) => {
  try {
    const branch = await Branch.findById(req.params.id)
      .populate('managerId', 'firstName lastName email phone')
      .lean();

    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'Branch not found',
      });
    }

    // Include total stock stats for this branch
    const stockStats = await Inventory.aggregate([
      { $match: { branchId: branch._id } },
      {
        $group: {
          _id: null,
          totalStock: { $sum: '$stock' },
          totalReserved: { $sum: '$reservedStock' },
          totalItems: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        ...branch,
        stats: stockStats[0] || { totalStock: 0, totalReserved: 0, totalItems: 0 },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create branch
// @route   POST /api/branches
// @access  Private (super_admin)
exports.createBranch = async (req, res, next) => {
  try {
    const { name, address, phone, workingHours, managerId } = req.body;

    const branch = await Branch.create({
      name,
      address,
      phone,
      workingHours,
      managerId,
    });

    res.status(201).json({
      success: true,
      data: branch,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update branch
// @route   PUT /api/branches/:id
// @access  Private (super_admin, branch_admin for own branch)
exports.updateBranch = async (req, res, next) => {
  try {
    if (
      req.user.role === 'branch_admin' &&
      req.user.branchId.toString() !== req.params.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update other branches',
      });
    }

    const allowed = ['name', 'address', 'phone', 'workingHours', 'isActive'];
    if (req.user.role === 'super_admin') {
      allowed.push('managerId');
    }

    const branch = await Branch.findById(req.params.id);
    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'Branch not found',
      });
    }

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        branch[key] = req.body[key];
      }
    }

    await branch.save();

    res.status(200).json({
      success: true,
      data: branch,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete branch (soft delete)
// @route   DELETE /api/branches/:id
// @access  Private (super_admin)
exports.deleteBranch = async (req, res, next) => {
  try {
    const branch = await Branch.findById(req.params.id);
    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'Branch not found',
      });
    }

    branch.isActive = false;
    await branch.save();

    res.status(200).json({
      success: true,
      message: 'Branch deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};
