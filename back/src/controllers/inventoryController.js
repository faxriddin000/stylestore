const Inventory = require('../models/Inventory');
const InventoryLog = require('../models/InventoryLog');
const Product = require('../models/Product');
const Branch = require('../models/Branch');
const { sendLowStockWarning } = require('../services/telegramService');

// @desc    Get inventory matrix / stock list
// @route   GET /api/inventory
// @access  Private (super_admin, branch_admin, warehouse_manager)
exports.getInventory = async (req, res, next) => {
  try {
    const filter = {};

    // Branch restriction for branch_admin and warehouse_manager
    if (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') {
      if (!req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: 'User is not assigned to any branch',
        });
      }
      filter.branchId = req.user.branchId;
    } else if (req.query.branchId) {
      filter.branchId = req.query.branchId;
    }

    if (req.query.productId) {
      filter.productId = req.query.productId;
    }

    if (req.query.color) {
      filter.color = { $regex: req.query.color, $options: 'i' };
    }

    if (req.query.size) {
      filter.size = req.query.size;
    }

    // Filter low stock items: stock <= lowStockThreshold
    if (req.query.lowStock === 'true') {
      filter.$expr = { $lte: ['$stock', '$lowStockThreshold'] };
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Inventory.find(filter)
        .populate('productId', 'name slug sku brand images price categoryId')
        .populate('branchId', 'name address phone')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Inventory.countDocuments(filter),
    ]);

    const formatted = items.map((inv) => ({
      ...inv,
      availableStock: Math.max(0, inv.stock - (inv.reservedStock || 0)),
      isLowStock: inv.stock <= inv.lowStockThreshold,
    }));

    res.status(200).json({
      success: true,
      count: formatted.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stock In (Restock, Initial, Return, Adjustment)
// @route   POST /api/inventory/stock-in
// @access  Private (super_admin, branch_admin, warehouse_manager)
exports.stockIn = async (req, res, next) => {
  try {
    const { branchId, productId, color, size, quantity, reason = 'stock_in', lowStockThreshold } = req.body;

    if (!branchId || !productId || !color || !size || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'branchId, productId, color, size, and positive quantity are required',
      });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer',
      });
    }

    // RBAC branch restriction
    if (
      (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') &&
      req.user.branchId.toString() !== branchId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify inventory for other branches',
      });
    }

    // Verify product exists and has this variant
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Find or create inventory record
    let inventory = await Inventory.findOne({
      branchId,
      productId,
      color: { $regex: new RegExp(`^${color}$`, 'i') },
      size: { $regex: new RegExp(`^${size}$`, 'i') },
    });

    const previousStock = inventory ? inventory.stock : 0;
    const newStock = previousStock + qty;

    if (!inventory) {
      inventory = await Inventory.create({
        branchId,
        productId,
        color,
        size,
        stock: newStock,
        reservedStock: 0,
        lowStockThreshold: lowStockThreshold !== undefined ? lowStockThreshold : 5,
      });
    } else {
      inventory.stock = newStock;
      if (lowStockThreshold !== undefined) {
        inventory.lowStockThreshold = lowStockThreshold;
      }
      await inventory.save();
    }

    // Write audit entry to InventoryLog
    const log = await InventoryLog.create({
      productId,
      branchId,
      color,
      size,
      previousStock,
      change: qty,
      newStock,
      reason,
      createdBy: req.user._id,
    });

    res.status(200).json({
      success: true,
      message: `Successfully stocked in ${qty} units`,
      data: inventory,
      log,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stock Out (Damaged, Expired, Adjustment, Transfer Out)
// @route   POST /api/inventory/stock-out
// @access  Private (super_admin, branch_admin, warehouse_manager)
exports.stockOut = async (req, res, next) => {
  try {
    const { branchId, productId, color, size, quantity, reason = 'stock_out' } = req.body;

    if (!branchId || !productId || !color || !size || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'branchId, productId, color, size, and positive quantity are required',
      });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer',
      });
    }

    // RBAC branch restriction
    if (
      (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') &&
      req.user.branchId.toString() !== branchId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify inventory for other branches',
      });
    }

    // Find inventory
    const inventory = await Inventory.findOne({
      branchId,
      productId,
      color: { $regex: new RegExp(`^${color}$`, 'i') },
      size: { $regex: new RegExp(`^${size}$`, 'i') },
    });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory record not found for this product variant at this branch',
      });
    }

    const availableStock = inventory.stock - inventory.reservedStock;
    if (availableStock < qty) {
      return res.status(400).json({
        success: false,
        message: `Cannot stock out ${qty} units. Only ${availableStock} unreserved units available (${inventory.reservedStock} units reserved in active orders).`,
      });
    }

    const previousStock = inventory.stock;
    const newStock = previousStock - qty;

    inventory.stock = newStock;
    await inventory.save();

    // Write audit log
    const log = await InventoryLog.create({
      productId,
      branchId,
      color,
      size,
      previousStock,
      change: -qty,
      newStock,
      reason,
      createdBy: req.user._id,
    });

    // Check if remaining available stock dropped to or below low stock threshold
    const remainingAvailable = inventory.stock - inventory.reservedStock;
    const threshold =
      inventory.lowStockThreshold !== undefined ? inventory.lowStockThreshold : 3;
    if (remainingAvailable <= threshold || remainingAvailable <= 3) {
      Promise.all([
        Branch.findById(branchId).select('name'),
        Product.findById(productId).select('name'),
      ])
        .then(([branch, product]) => {
          sendLowStockWarning({
            branchName: branch ? branch.name : 'Filial',
            productName: product ? product.name : 'Mahsulot',
            color,
            size,
            availableStock: remainingAvailable,
            threshold,
          }).catch((err) =>
            console.error('[InventoryController] Telegram low stock alert error:', err.message)
          );
        })
        .catch((err) =>
          console.error('[InventoryController] Branch/Product lookup error:', err.message)
        );
    }

    res.status(200).json({
      success: true,
      message: `Successfully removed ${qty} units from stock`,
      data: inventory,
      log,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Inventory Logs (Audit Trail)
// @route   GET /api/inventory/logs
// @access  Private (super_admin, branch_admin, warehouse_manager)
exports.getInventoryLogs = async (req, res, next) => {
  try {
    const filter = {};

    // Branch restriction
    if (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') {
      filter.branchId = req.user.branchId;
    } else if (req.query.branchId) {
      filter.branchId = req.query.branchId;
    }

    if (req.query.productId) {
      filter.productId = req.query.productId;
    }

    if (req.query.reason) {
      filter.reason = req.query.reason;
    }

    if (req.query.startDate || req.query.endDate) {
      filter.createdAt = {};
      if (req.query.startDate) filter.createdAt.$gte = new Date(req.query.startDate);
      if (req.query.endDate) filter.createdAt.$lte = new Date(req.query.endDate);
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      InventoryLog.find(filter)
        .populate('productId', 'name sku brand')
        .populate('branchId', 'name address')
        .populate('createdBy', 'firstName lastName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      InventoryLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};
