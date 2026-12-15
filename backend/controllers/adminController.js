const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

// GET /api/admin/dashboard
const getDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalReports, totalLost, totalFound, pendingClaims, claimedCount, returnedCount] =
      await Promise.all([
        User.countDocuments(),
        Item.countDocuments(),
        Item.countDocuments({ type: 'lost' }),
        Item.countDocuments({ type: 'found' }),
        Claim.countDocuments({ status: 'Pending' }),
        Item.countDocuments({ status: 'Claimed' }),
        Item.countDocuments({ status: 'Returned' }),
      ]);

    return res.status(200).json({
      stats: {
        totalUsers,
        totalReports,
        totalLost,
        totalFound,
        pendingClaims,
        claimedCount,
        returnedCount,
      },
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/admin/users
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (err) {
    return next(err);
  }
};

// GET /api/admin/items
const getItems = async (req, res, next) => {
  try {
    const items = await Item.find()
      .select('-privateDetails')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ items });
  } catch (err) {
    return next(err);
  }
};

// GET /api/admin/claims
const getClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find()
      .populate({ path: 'itemId', select: '+privateDetails' })
      .populate('claimantId', 'name email')
      .populate('reporterId', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ claims });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDashboard,
  getUsers,
  getItems,
  getClaims,
};
