const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema(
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
      required: true,
      trim: true,
    },
    size: {
      type: String,
      required: true,
      trim: true,
    },
    previousStock: {
      type: Number,
      required: true,
    },
    change: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      trim: true,
      enum: [
        'initial_stock',
        'sale',
        'return',
        'restock',
        'adjustment',
        'transfer_in',
        'transfer_out',
        'damaged',
        'expired',
        'order_reserved',
        'order_cancelled',
        'order_delivered',
        'stock_in',
        'stock_out',
      ],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

inventoryLogSchema.index({ productId: 1, branchId: 1 });
inventoryLogSchema.index({ createdAt: -1 });
inventoryLogSchema.index({ reason: 1 });
inventoryLogSchema.index({ createdBy: 1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
