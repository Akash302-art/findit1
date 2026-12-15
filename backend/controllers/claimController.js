const Claim = require('../models/Claim');
const Item = require('../models/Item');

// POST /api/claims
const createClaim = async (req, res, next) => {
  try {
    const { itemId, reason, ownershipDetails } = req.body;

    if (!itemId || !reason || !ownershipDetails) {
      return res.status(400).json({
        message: 'Item, reason for claim, and private identifying details are required.',
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item report not found.' });
    }

    if (item.userId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot submit a claim on your own report.' });
    }

    if (['Claimed', 'Returned'].includes(item.status)) {
      return res.status(400).json({ message: 'This item has already been claimed or returned.' });
    }

    const existingPending = await Claim.findOne({
      itemId: item._id,
      claimantId: req.user._id,
      status: 'Pending',
    });

    if (existingPending) {
      return res.status(400).json({ message: 'You already have a pending claim on this item.' });
    }

    const claim = await Claim.create({
      itemId: item._id,
      claimantId: req.user._id,
      reporterId: item.userId,
      reason: reason.trim(),
      ownershipDetails: ownershipDetails.trim(),
      status: 'Pending',
    });

    if (['Lost', 'Found'].includes(item.status)) {
      item.status = 'Claim Pending';
      await item.save();
    }

    const populated = await Claim.findById(claim._id)
      .populate({ path: 'itemId', select: '-privateDetails' })
      .populate('reporterId', 'name');

    return res.status(201).json({
      message: 'Claim submitted successfully. Wait for reporter or admin review.',
      claim: populated,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/claims/my-claims
const getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimantId: req.user._id })
      .populate({ path: 'itemId', select: '-privateDetails' })
      .populate('reporterId', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({ claims });
  } catch (err) {
    return next(err);
  }
};

// GET /api/claims/received
const getReceivedClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ reporterId: req.user._id })
      .populate({ path: 'itemId', select: '+privateDetails' })
      .populate('claimantId', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ claims });
  } catch (err) {
    return next(err);
  }
};

// PUT /api/claims/:id/status
const updateClaimStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected.' });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ message: 'Claim not found.' });
    }

    const isReporter = claim.reporterId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isReporter && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to review this claim.' });
    }

    if (claim.status !== 'Pending') {
      return res.status(400).json({ message: `This claim has already been ${claim.status.toLowerCase()}.` });
    }

    const item = await Item.findById(claim.itemId);

    claim.status = status;
    await claim.save();

    if (status === 'Approved') {
      await Claim.updateMany(
        {
          itemId: claim.itemId,
          _id: { $ne: claim._id },
          status: 'Pending',
        },
        { status: 'Rejected' }
      );

      if (item) {
        item.status = 'Claimed';
        await item.save();
      }
    } else if (status === 'Rejected') {
      const otherPending = await Claim.countDocuments({
        itemId: claim.itemId,
        status: 'Pending',
      });

      if (item && otherPending === 0 && item.status === 'Claim Pending') {
        item.status = item.type === 'found' ? 'Found' : 'Lost';
        await item.save();
      }
    }

    return res.status(200).json({
      message: `Claim ${status.toLowerCase()} successfully.`,
      claim,
      itemStatus: item ? item.status : null,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createClaim,
  getMyClaims,
  getReceivedClaims,
  updateClaimStatus,
};
