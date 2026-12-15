const mongoose = require('mongoose');

const CATEGORIES = [
  'Electronics',
  'Documents',
  'Accessories',
  'Books and Stationery',
  'Clothing',
  'Other',
];

const ITEM_TYPES = ['lost', 'found'];

const ITEM_STATUSES = ['Lost', 'Found', 'Claim Pending', 'Claimed', 'Returned'];

const itemSchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [120, 'Item name cannot exceed 120 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: CATEGORIES,
      message: 'Invalid category selected',
    },
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [150, 'Location cannot exceed 150 characters'],
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
  },
  image: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    required: [true, 'Report type is required'],
    enum: ITEM_TYPES,
  },
  status: {
    type: String,
    enum: ITEM_STATUSES,
    default: function defaultStatus() {
      return this.type === 'found' ? 'Found' : 'Lost';
    },
  },
  privateDetails: {
    type: String,
    required: [true, 'Identifying details are required for verification'],
    trim: true,
    maxlength: [500, 'Identifying details cannot exceed 500 characters'],
    select: false,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

itemSchema.index({ itemName: 'text', description: 'text', location: 'text' });
itemSchema.index({ type: 1, category: 1, createdAt: -1 });

module.exports = mongoose.model('Item', itemSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.ITEM_TYPES = ITEM_TYPES;
module.exports.ITEM_STATUSES = ITEM_STATUSES;
