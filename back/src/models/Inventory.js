const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product ID is required'],
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: [true, 'Branch ID is required'],
    },
    color: {
      type: String,
      required: [true, 'Color is required'],
      trim: true,
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    reservedStock: {
      type: Number,
      default: 0,
      min: [0, 'Reserved stock cannot be negative'],
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: [0, 'Low stock threshold cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index
inventorySchema.index(
  { productId: 1, branchId: 1, color: 1, size: 1 },
  { unique: true }
);
inventorySchema.index({ branchId: 1 });
inventorySchema.index({ productId: 1 });
inventorySchema.index({ stock: 1 });

// Virtual for available stock
inventorySchema.virtual('availableStock').get(function () {
  return this.stock - this.reservedStock;
});

// Virtual for low stock check
inventorySchema.virtual('isLowStock').get(function () {
  return this.stock <= this.lowStockThreshold;
});

inventorySchema.set('toJSON', { virtuals: true });
inventorySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Inventory', inventorySchema);
