const User = require('../models/User');
const Order = require('../models/Order');

// @desc    Get all customers with order statistics
// @route   GET /api/customers
// @access  Private (super_admin, branch_admin)
exports.getCustomers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    const filter = { role: 'customer' };

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [customers, total] = await Promise.all([
      User.find(filter)
        .select('-password -refreshToken')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
    ]);

    // Aggregate order stats per customer
    const customerIds = customers.map((c) => c._id);
    const orderStats = await Order.aggregate([
      { $match: { customerId: { $in: customerIds } } },
      {
        $group: {
          _id: '$customerId',
          orderCount: { $sum: 1 },
          totalSpent: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalPrice', 0],
            },
          },
          lastOrderDate: { $max: '$createdAt' },
        },
      },
    ]);

    const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));

    const enriched = customers.map((cust) => {
      const stats = statsMap.get(cust._id.toString()) || {
        orderCount: 0,
        totalSpent: 0,
        lastOrderDate: null,
      };
      return {
        ...cust,
        orderCount: stats.orderCount,
        totalSpent: stats.totalSpent,
        lastOrderDate: stats.lastOrderDate,
      };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer details with order history
// @route   GET /api/customers/:id
// @access  Private (super_admin, branch_admin)
exports.getCustomerById = async (req, res, next) => {
  try {
    const customer = await User.findOne({ _id: req.params.id, role: 'customer' })
      .select('-password -refreshToken')
      .lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    const orders = await Order.find({ customerId: customer._id })
      .populate('branchId', 'name address')
      .sort({ createdAt: -1 })
      .lean();

    const totalSpent = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalPrice, 0);

    res.status(200).json({
      success: true,
      data: {
        ...customer,
        orderCount: orders.length,
        totalSpent,
        orders,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer status / details
// @route   PUT /api/customers/:id
// @access  Private (super_admin)
exports.updateCustomer = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, isActive } = req.body;

    const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    if (firstName !== undefined) customer.firstName = firstName;
    if (lastName !== undefined) customer.lastName = lastName;
    if (phone !== undefined) customer.phone = phone;
    if (isActive !== undefined) customer.isActive = isActive;

    await customer.save();

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};
