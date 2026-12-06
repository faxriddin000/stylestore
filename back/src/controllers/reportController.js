const Order = require('../models/Order');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const Branch = require('../models/Branch');
const User = require('../models/User');

// Helper to get branch match condition based on user role
const getBranchMatch = (req) => {
  if (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') {
    return { branchId: req.user.branchId };
  }
  if (req.query.branchId) {
    const mongoose = require('mongoose');
    return { branchId: new mongoose.Types.ObjectId(req.query.branchId) };
  }
  return {};
};

// @desc    Overall dashboard summary stats
// @route   GET /api/reports/summary
// @access  Private (super_admin, branch_admin)
exports.getSummary = async (req, res, next) => {
  try {
    const branchMatch = getBranchMatch(req);

    // Sales and order metrics
    const orderAgg = await Order.aggregate([
      { $match: branchMatch },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalPrice', 0],
            },
          },
          totalOrders: { $sum: 1 },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'cancelled'] }, 1, 0] },
          },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'pending'] }, 1, 0] },
          },
        },
      },
    ]);

    // Inventory metrics
    const inventoryMatch = req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager'
      ? { branchId: req.user.branchId }
      : (req.query.branchId ? { branchId: new (require('mongoose').Types.ObjectId)(req.query.branchId) } : {});

    const invAgg = await Inventory.aggregate([
      { $match: inventoryMatch },
      {
        $group: {
          _id: null,
          totalStock: { $sum: '$stock' },
          totalReserved: { $sum: '$reservedStock' },
          lowStockCount: {
            $sum: {
              $cond: [{ $lte: ['$stock', '$lowStockThreshold'] }, 1, 0],
            },
          },
        },
      },
    ]);

    // Counts
    const activeProductsCount = await Product.countDocuments({ isActive: true });
    const customersCount = await User.countDocuments({ role: 'customer' });
    const branchesCount = await Branch.countDocuments({ isActive: true });

    const orderData = orderAgg[0] || {
      totalRevenue: 0,
      totalOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      pendingOrders: 0,
    };

    const invData = invAgg[0] || {
      totalStock: 0,
      totalReserved: 0,
      lowStockCount: 0,
    };

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: orderData.totalRevenue,
        totalOrders: orderData.totalOrders,
        deliveredOrders: orderData.deliveredOrders,
        cancelledOrders: orderData.cancelledOrders,
        pendingOrders: orderData.pendingOrders,
        totalStock: invData.totalStock,
        totalReserved: invData.totalReserved,
        lowStockCount: invData.lowStockCount,
        activeProductsCount,
        customersCount,
        branchesCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Daily sales and orders report (last 30 days)
// @route   GET /api/reports/daily
// @access  Private (super_admin, branch_admin)
exports.getDailyReport = async (req, res, next) => {
  try {
    const branchMatch = getBranchMatch(req);
    const days = parseInt(req.query.days, 10) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const data = await Order.aggregate([
      {
        $match: {
          ...branchMatch,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalPrice', 0],
            },
          },
          paidOrders: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'cancelled'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          totalOrders: 1,
          totalRevenue: 1,
          paidOrders: 1,
          cancelledOrders: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Weekly sales and orders report
// @route   GET /api/reports/weekly
// @access  Private (super_admin, branch_admin)
exports.getWeeklyReport = async (req, res, next) => {
  try {
    const branchMatch = getBranchMatch(req);
    const weeks = parseInt(req.query.weeks, 10) || 12;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - weeks * 7);

    const data = await Order.aggregate([
      {
        $match: {
          ...branchMatch,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $isoWeekYear: '$createdAt' },
            week: { $isoWeek: '$createdAt' },
          },
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalPrice', 0],
            },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
      {
        $project: {
          _id: 0,
          week: { $concat: [{ $toString: '$_id.year' }, '-W', { $toString: '$_id.week' }] },
          totalOrders: 1,
          totalRevenue: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Monthly sales and orders report
// @route   GET /api/reports/monthly
// @access  Private (super_admin, branch_admin)
exports.getMonthlyReport = async (req, res, next) => {
  try {
    const branchMatch = getBranchMatch(req);
    const months = parseInt(req.query.months, 10) || 12;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const data = await Order.aggregate([
      {
        $match: {
          ...branchMatch,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalPrice', 0],
            },
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          month: '$_id',
          totalOrders: 1,
          totalRevenue: 1,
          deliveredOrders: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Branch performance comparison
// @route   GET /api/reports/branches
// @access  Private (super_admin)
exports.getBranchReport = async (req, res, next) => {
  try {
    const branchPerformance = await Order.aggregate([
      {
        $group: {
          _id: '$branchId',
          totalOrders: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalPrice', 0],
            },
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] },
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$orderStatus', 'cancelled'] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'branches',
          localField: '_id',
          foreignField: '_id',
          as: 'branch',
        },
      },
      { $unwind: '$branch' },
      {
        $project: {
          _id: 1,
          branchName: '$branch.name',
          address: '$branch.address',
          phone: '$branch.phone',
          totalOrders: 1,
          totalRevenue: 1,
          deliveredOrders: 1,
          cancelledOrders: 1,
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    res.status(200).json({
      success: true,
      count: branchPerformance.length,
      data: branchPerformance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Product performance & top sellers
// @route   GET /api/reports/products
// @access  Private (super_admin, branch_admin)
exports.getProductReport = async (req, res, next) => {
  try {
    const branchMatch = getBranchMatch(req);

    const productPerformance = await Order.aggregate([
      { $match: { ...branchMatch, orderStatus: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          orderCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product',
        },
      },
      { $unwind: '$product' },
      {
        $project: {
          _id: 1,
          name: '$product.name',
          sku: '$product.sku',
          brand: '$product.brand',
          price: '$product.price',
          totalSold: 1,
          totalRevenue: 1,
          orderCount: 1,
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 20 },
    ]);

    res.status(200).json({
      success: true,
      count: productPerformance.length,
      data: productPerformance,
    });
  } catch (error) {
    next(error);
  }
};
