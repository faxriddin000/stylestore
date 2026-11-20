const Product = require('../models/Product');
const Category = require('../models/Category');
const Inventory = require('../models/Inventory');
const Review = require('../models/Review');
const Discount = require('../models/Discount');
const Order = require('../models/Order');

// @desc    Get all products (with search, filters, sorting, pagination)
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      gender,
      season,
      color,
      size,
      minPrice,
      maxPrice,
      discount: hasDiscount,
      inStock,
      sort: sortParam,
      page = 1,
      limit = 12,
      active,
    } = req.query;

    const filter = {};

    // Only show active products by default (admin can pass active=all)
    if (active !== 'all') {
      filter.isActive = true;
    }

    // Text search on name, brand, description
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Category filter (by slug or id)
    if (category) {
      const cat = await Category.findOne({
        $or: [
          { slug: category },
          { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null },
        ],
      });
      if (cat) {
        filter.categoryId = cat._id;
      }
    }

    // Direct filters
    if (brand) filter.brand = { $regex: brand, $options: 'i' };
    if (gender) filter.gender = gender;
    if (season) filter.season = season;

    // Variant-level filters
    if (color) filter['variants.color'] = { $regex: color, $options: 'i' };
    if (size) filter['variants.size'] = size;

    // Price range
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Discount filter
    if (hasDiscount === 'true') {
      filter.discountPrice = { $ne: null };
    }

    // In-stock filter
    if (inStock === 'true') {
      const inStockProducts = await Inventory.aggregate([
        {
          $group: {
            _id: '$productId',
            totalAvailable: {
              $sum: { $subtract: ['$stock', '$reservedStock'] },
            },
          },
        },
        { $match: { totalAvailable: { $gt: 0 } } },
      ]);
      const inStockIds = inStockProducts.map((p) => p._id);
      filter._id = { $in: inStockIds };
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    // Handle special sorting: best-selling, top-rated
    if (sortParam === 'best-selling' || sortParam === 'best_selling') {
      const salesAgg = await Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.productId',
            totalSold: { $sum: '$items.quantity' },
          },
        },
        { $sort: { totalSold: -1 } },
      ]);

      const total = await Product.countDocuments(filter);
      let products = await Product.find(filter)
        .populate('categoryId', 'name slug')
        .lean();

      const salesMap = new Map(salesAgg.map((s) => [s._id.toString(), s.totalSold]));
      products.sort((a, b) => {
        const soldA = salesMap.get(a._id.toString()) || 0;
        const soldB = salesMap.get(b._id.toString()) || 0;
        return soldB - soldA;
      });

      const paginated = products.slice(skip, skip + limitNum);

      return res.status(200).json({
        success: true,
        count: paginated.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        data: paginated,
      });
    }

    if (sortParam === 'top-rated' || sortParam === 'top_rated') {
      const ratingAgg = await Review.aggregate([
        {
          $group: {
            _id: '$productId',
            avgRating: { $avg: '$rating' },
            reviewCount: { $sum: 1 },
          },
        },
        { $sort: { avgRating: -1, reviewCount: -1 } },
      ]);

      const total = await Product.countDocuments(filter);
      let products = await Product.find(filter)
        .populate('categoryId', 'name slug')
        .lean();

      const ratingMap = new Map(
        ratingAgg.map((r) => [r._id.toString(), r.avgRating])
      );
      products.sort((a, b) => {
        const rateA = ratingMap.get(a._id.toString()) || 0;
        const rateB = ratingMap.get(b._id.toString()) || 0;
        return rateB - rateA;
      });

      const paginated = products.slice(skip, skip + limitNum);

      return res.status(200).json({
        success: true,
        count: paginated.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        data: paginated,
      });
    }

    // Standard sorting
    let sortObj = { createdAt: -1 };
    if (sortParam === 'price_asc' || sortParam === 'price-asc') {
      sortObj = { price: 1 };
    } else if (sortParam === 'price_desc' || sortParam === 'price-desc') {
      sortObj = { price: -1 };
    } else if (sortParam === 'newest') {
      sortObj = { createdAt: -1 };
    } else if (sortParam === 'name_asc') {
      sortObj = { name: 1 };
    } else if (sortParam === 'name_desc') {
      sortObj = { name: -1 };
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by slug (with stock breakdown, reviews, discounts)
// @route   GET /api/products/:slug
// @access  Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      slug: req.params.slug,
      isActive: true,
    })
      .populate('categoryId', 'name slug')
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Real-time stock breakdown per branch
    const inventory = await Inventory.find({ productId: product._id })
      .populate('branchId', 'name address phone workingHours')
      .lean();

    const stockBreakdown = inventory.map((inv) => ({
      branch: inv.branchId,
      color: inv.color,
      size: inv.size,
      available: Math.max(0, inv.stock - inv.reservedStock),
      stock: inv.stock,
      reservedStock: inv.reservedStock,
      isLowStock: inv.stock <= inv.lowStockThreshold,
    }));

    // Reviews
    const reviews = await Review.find({ productId: product._id })
      .populate('customerId', 'firstName lastName')
      .sort({ createdAt: -1 })
      .lean();

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    // Active discounts
    const now = new Date();
    const activeDiscounts = await Discount.find({
      productIds: product._id,
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    }).lean();

    res.status(200).json({
      success: true,
      data: {
        ...product,
        stockBreakdown,
        reviews,
        reviewCount: reviews.length,
        avgRating: Math.round(avgRating * 10) / 10,
        activeDiscounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by ID (admin)
// @route   GET /api/products/id/:id
// @access  Private (admin)
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('categoryId', 'name slug')
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private (super_admin, branch_admin)
exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      sku,
      brand,
      categoryId,
      gender,
      season,
      price,
      discountPrice,
      images,
      variants,
    } = req.body;

    const product = await Product.create({
      name,
      description,
      sku,
      brand,
      categoryId,
      gender,
      season,
      price,
      discountPrice,
      images,
      variants,
    });

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (super_admin, branch_admin)
exports.updateProduct = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'description',
      'sku',
      'brand',
      'categoryId',
      'gender',
      'season',
      'price',
      'discountPrice',
      'images',
      'variants',
      'isActive',
    ];

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    await product.save();

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product (soft delete)
// @route   DELETE /api/products/:id
// @access  Private (super_admin)
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    product.isActive = false;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};
