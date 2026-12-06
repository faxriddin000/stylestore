const Discount = require('../models/Discount');

// @desc    Get all discounts
// @route   GET /api/discounts
// @access  Public / Admin
exports.getDiscounts = async (req, res, next) => {
  try {
    const filter = {};
    const now = new Date();

    if (req.query.activeOnly === 'true') {
      filter.isActive = true;
      filter.startDate = { $lte: now };
      filter.endDate = { $gte: now };
    }

    const discounts = await Discount.find(filter)
      .populate('productIds', 'name slug price images')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: discounts.length,
      data: discounts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single discount
// @route   GET /api/discounts/:id
// @access  Public / Admin
exports.getDiscount = async (req, res, next) => {
  try {
    const discount = await Discount.findById(req.params.id)
      .populate('productIds', 'name slug price images')
      .lean();

    if (!discount) {
      return res.status(404).json({
        success: false,
        message: 'Discount not found',
      });
    }

    res.status(200).json({
      success: true,
      data: discount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create discount
// @route   POST /api/discounts
// @access  Private (super_admin)
exports.createDiscount = async (req, res, next) => {
  try {
    const { title, type, value, productIds, startDate, endDate, isActive } = req.body;

    const discount = await Discount.create({
      title,
      type,
      value,
      productIds: productIds || [],
      startDate,
      endDate,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      data: discount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update discount
// @route   PUT /api/discounts/:id
// @access  Private (super_admin)
exports.updateDiscount = async (req, res, next) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) {
      return res.status(404).json({
        success: false,
        message: 'Discount not found',
      });
    }

    const fields = ['title', 'type', 'value', 'productIds', 'startDate', 'endDate', 'isActive'];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        discount[f] = req.body[f];
      }
    }

    await discount.save();

    res.status(200).json({
      success: true,
      data: discount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete discount
// @route   DELETE /api/discounts/:id
// @access  Private (super_admin)
exports.deleteDiscount = async (req, res, next) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) {
      return res.status(404).json({
        success: false,
        message: 'Discount not found',
      });
    }

    discount.isActive = false;
    await discount.save();

    res.status(200).json({
      success: true,
      message: 'Discount deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};
