const mongoose = require('mongoose');

const CLAIM_STATUSES = ['Pending', 'Approved', 'Rejected'];

const claimSchema = new mongoose.Schema({
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true,
  },
  claimantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reason: {
    type: String,
    required: [true, 'Reason for claim is required'],
    trim: true,
    maxlength: [400, 'Reason cannot exceed 400 characters'],
  },
  ownershipDetails: {
    type: String,
    required: [true, 'Private identifying details are required'],
    trim: true,
    maxlength: [600, 'Ownership details cannot exceed 600 characters'],
  },
  status: {
    type: String,
    enum: CLAIM_STATUSES,
    default: 'Pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

claimSchema.index({ itemId: 1, claimantId: 1 });

module.exports = mongoose.model('Claim', claimSchema);
module.exports.CLAIM_STATUSES = CLAIM_STATUSES;
