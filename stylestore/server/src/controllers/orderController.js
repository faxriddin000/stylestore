const Order = require('../models/Order');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const InventoryLog = require('../models/InventoryLog');
const Discount = require('../models/Discount');

// Helper to calculate effective price for a product considering active discounts
const calculateEffectivePrice = async (product) => {
  let effectivePrice = product.price;

  // If product has discountPrice set directly
  if (product.discountPrice !== null && product.discountPrice !== undefined && product.discountPrice < product.price) {
    effectivePrice = product.discountPrice;
  }

  // Check active discount campaigns
  const now = new Date();
  const activeDiscounts = await Discount.find({
    productIds: product._id,
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  });

  for (const discount of activeDiscounts) {
    let discounted = product.price;
    if (discount.type === 'percentage') {
      discounted = Math.round(product.price * (1 - discount.value / 100));
    } else if (discount.type === 'fixed') {
      discounted = Math.max(0, product.price - discount.value);
    }
    if (discounted < effectivePrice) {
      effectivePrice = discounted;
    }
  }

  return effectivePrice;
};

// @desc    Create new order with atomic stock reservation
// @route   POST /api/orders
// @access  Private (customer, super_admin, branch_admin)
exports.createOrder = async (req, res, next) => {
  const reservedItems = []; // Track reservations to rollback if any item fails

  try {
    const {
      branchId,
      items,
      customerName,
      phone,
      address,
      city,
      deliveryMethod = 'pickup',
      paymentMethod = 'cash',
      notes,
    } = req.body;

    if (!branchId) {
      return res.status(400).json({
        success: false,
        message: 'branchId is required',
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item',
      });
    }

    // Customer info defaults to logged-in user if not provided
    const finalCustomerName = customerName || req.user.fullName || `${req.user.firstName} ${req.user.lastName}`;
    const finalPhone = phone || req.user.phone || '';

    // Step 1: Validate products and build snapshot with real backend prices
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const { productId, color, size, quantity } = item;

      if (!productId || !color || !size || !quantity || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item data: productId, color, size, and positive quantity required',
        });
      }

      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Product ${productId} is not available`,
        });
      }

      // Check variant exists on product
      const variantExists = product.variants.some(
        (v) => v.color.toLowerCase() === color.toLowerCase() && v.size.toLowerCase() === size.toLowerCase()
      );
      if (!variantExists) {
        return res.status(400).json({
          success: false,
          message: `Variant (${color}, ${size}) does not exist for product ${product.name}`,
        });
      }

      // Calculate verified backend price
      const price = await calculateEffectivePrice(product);
      const itemTotal = price * quantity;
      subtotal += itemTotal;

      validatedItems.push({
        productId: product._id,
        productName: product.name,
        color,
        size,
        quantity,
        price,
      });
    }

    // Step 2: Atomic Stock Reservation
    // We atomically increment reservedStock for each item only if (stock - reservedStock) >= quantity
    for (const item of validatedItems) {
      const updatedInventory = await Inventory.findOneAndUpdate(
        {
          productId: item.productId,
          branchId,
          color: { $regex: new RegExp(`^${item.color}$`, 'i') },
          size: { $regex: new RegExp(`^${item.size}$`, 'i') },
          $expr: {
            $gte: [{ $subtract: ['$stock', '$reservedStock'] }, item.quantity],
          },
        },
        {
          $inc: { reservedStock: item.quantity },
        },
        { new: true }
      );

      if (!updatedInventory) {
        // Rollback all previously reserved items in this order
        for (const resItem of reservedItems) {
          await Inventory.findOneAndUpdate(
            {
              productId: resItem.productId,
              branchId,
              color: { $regex: new RegExp(`^${resItem.color}$`, 'i') },
              size: { $regex: new RegExp(`^${resItem.size}$`, 'i') },
            },
            {
              $inc: { reservedStock: -resItem.quantity },
            }
          );
        }

        return res.status(400).json({
          success: false,
          message: `Insufficient available stock for ${item.productName} (${item.color}, ${item.size}) at selected branch`,
        });
      }

      // Track successful reservation
      reservedItems.push({
        ...item,
        inventoryId: updatedInventory._id,
        newStock: updatedInventory.stock,
      });
    }

    // Step 3: Log all reservations in InventoryLog
    for (const item of reservedItems) {
      await InventoryLog.create({
        productId: item.productId,
        branchId,
        color: item.color,
        size: item.size,
        previousStock: item.newStock,
        change: item.quantity,
        newStock: item.newStock,
        reason: 'order_reserved',
        createdBy: req.user._id,
      });
    }

    // Step 4: Calculate totals
    const deliveryPrice = deliveryMethod === 'delivery' ? 25000 : 0; // Standard 25,000 UZS delivery fee
    const discount = 0;
    const totalPrice = subtotal - discount + deliveryPrice;

    // Step 5: Create and save Order
    const order = await Order.create({
      customerId: req.user._id,
      branchId,
      items: validatedItems,
      subtotal,
      discount,
      deliveryPrice,
      totalPrice,
      customerName: finalCustomerName,
      phone: finalPhone,
      address: address || '',
      city: city || 'Tashkent',
      deliveryMethod,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    // If any unexpected failure occurred, rollback any held reservations
    if (reservedItems.length > 0) {
      for (const resItem of reservedItems) {
        try {
          await Inventory.findByIdAndUpdate(resItem.inventoryId, {
            $inc: { reservedStock: -resItem.quantity },
          });
        } catch (rollbackErr) {
          console.error('Error rolling back reservation:', rollbackErr);
        }
      }
    }
    next(error);
  }
};

// @desc    Get all orders (RBAC: super_admin sees all, branch_admin sees own branch)
// @route   GET /api/orders
// @access  Private (super_admin, branch_admin, warehouse_manager)
exports.getOrders = async (req, res, next) => {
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

    if (req.query.orderStatus) {
      filter.orderStatus = req.query.orderStatus;
    }
    if (req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('customerId', 'firstName lastName email phone')
        .populate('branchId', 'name address phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in customer's orders
// @route   GET /api/orders/my
// @access  Private (customer, all authenticated)
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .populate('branchId', 'name address phone workingHours')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customerId', 'firstName lastName email phone')
      .populate('branchId', 'name address phone workingHours')
      .populate('items.productId', 'name slug images brand')
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Customer can only view their own order
    if (req.user.role === 'customer' && order.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    // Branch admin can only view their branch orders
    if (
      (req.user.role === 'branch_admin' || req.user.role === 'warehouse_manager') &&
      order.branchId._id.toString() !== req.user.branchId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view orders from other branches',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status with automated stock adjustments
// @route   PATCH /api/orders/:id/status
// @access  Private (super_admin, branch_admin)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus, notes } = req.body;

    const validStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'returned',
    ];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Branch admin check
    if (
      req.user.role === 'branch_admin' &&
      order.branchId.toString() !== req.user.branchId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update orders for other branches',
      });
    }

    const previousStatus = order.orderStatus;

    // Disallow re-updating cancelled or delivered orders
    if (previousStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update a cancelled order',
      });
    }
    if (previousStatus === 'delivered' && status !== 'returned') {
      return res.status(400).json({
        success: false,
        message: 'Order is already delivered',
      });
    }

    // Case 1: Status changed to CANCELLED
    if (status === 'cancelled') {
      // Release reserved stock back to available stock
      for (const item of order.items) {
        const inv = await Inventory.findOneAndUpdate(
          {
            productId: item.productId,
            branchId: order.branchId,
            color: { $regex: new RegExp(`^${item.color}$`, 'i') },
            size: { $regex: new RegExp(`^${item.size}$`, 'i') },
          },
          {
            $inc: { reservedStock: -item.quantity },
          },
          { new: true }
        );

        if (inv) {
          await InventoryLog.create({
            productId: item.productId,
            branchId: order.branchId,
            color: item.color,
            size: item.size,
            previousStock: inv.stock,
            change: -item.quantity,
            newStock: inv.stock,
            reason: 'order_cancelled',
            createdBy: req.user._id,
          });
        }
      }
    }

    // Case 2: Status changed to DELIVERED
    if (status === 'delivered') {
      // Decrement both stock and reservedStock
      for (const item of order.items) {
        const currentInv = await Inventory.findOne({
          productId: item.productId,
          branchId: order.branchId,
          color: { $regex: new RegExp(`^${item.color}$`, 'i') },
          size: { $regex: new RegExp(`^${item.size}$`, 'i') },
        });

        const prevStock = currentInv ? currentInv.stock : 0;

        const inv = await Inventory.findOneAndUpdate(
          {
            productId: item.productId,
            branchId: order.branchId,
            color: { $regex: new RegExp(`^${item.color}$`, 'i') },
            size: { $regex: new RegExp(`^${item.size}$`, 'i') },
          },
          {
            $inc: {
              stock: -item.quantity,
              reservedStock: -item.quantity,
            },
          },
          { new: true }
        );

        await InventoryLog.create({
          productId: item.productId,
          branchId: order.branchId,
          color: item.color,
          size: item.size,
          previousStock: prevStock,
          change: -item.quantity,
          newStock: inv ? inv.stock : prevStock - item.quantity,
          reason: 'order_delivered',
          createdBy: req.user._id,
        });
      }

      // If COD / cash payment method, set paymentStatus: 'paid'
      if (order.paymentMethod === 'cash') {
        order.paymentStatus = 'paid';
      }
    }

    order.orderStatus = status;
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }
    if (notes) {
      order.notes = notes;
    }

    await order.save();

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order (Customer can cancel if pending, Admin can cancel anytime before delivery)
// @route   PATCH /api/orders/:id/cancel
// @access  Private (customer, super_admin, branch_admin)
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Role verification
    if (req.user.role === 'customer') {
      if (order.customerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to cancel this order',
        });
      }
      if (order.orderStatus !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Customer can only cancel orders that are still pending',
        });
      }
    } else if (req.user.role === 'branch_admin') {
      if (order.branchId.toString() !== req.user.branchId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to cancel orders for other branches',
        });
      }
    }

    if (order.orderStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Order is already cancelled',
      });
    }

    if (order.orderStatus === 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel an order that has already been delivered',
      });
    }

    // Release reserved stock back to available stock
    for (const item of order.items) {
      const inv = await Inventory.findOneAndUpdate(
        {
          productId: item.productId,
          branchId: order.branchId,
          color: { $regex: new RegExp(`^${item.color}$`, 'i') },
          size: { $regex: new RegExp(`^${item.size}$`, 'i') },
        },
        {
          $inc: { reservedStock: -item.quantity },
        },
        { new: true }
      );

      if (inv) {
        await InventoryLog.create({
          productId: item.productId,
          branchId: order.branchId,
          color: item.color,
          size: item.size,
          previousStock: inv.stock,
          change: -item.quantity,
          newStock: inv.stock,
          reason: 'order_cancelled',
          createdBy: req.user._id,
        });
      }
    }

    order.orderStatus = 'cancelled';
    if (req.body.reason) {
      order.notes = order.notes
        ? `${order.notes} | Cancellation reason: ${req.body.reason}`
        : `Cancellation reason: ${req.body.reason}`;
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order cancelled and reserved stock restored successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
