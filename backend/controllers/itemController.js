const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { ITEM_STATUSES } = require('../models/Item');
const { findPossibleMatches } = require('../utils/matchItems');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function removeUploadedFile(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const filename = path.basename(imagePath);
  const fullPath = path.join(__dirname, '..', 'uploads', filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, () => {});
  }
}

// POST /api/items
const createItem = async (req, res, next) => {
  try {
    const { itemName, category, description, location, date, type, privateDetails } = req.body;

    if (!itemName || !category || !description || !location || !date || !type || !privateDetails) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ message: 'All required fields including identifying details must be provided.' });
    }

    if (!['lost', 'found'].includes(type)) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ message: 'Item type must be lost or found.' });
    }

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ message: 'Please provide a valid date.' });
    }

    const item = await Item.create({
      itemName: itemName.trim(),
      category,
      description: description.trim(),
      location: location.trim(),
      date: parsedDate,
      image: req.file ? `/uploads/${req.file.filename}` : '',
      type,
      status: type === 'found' ? 'Found' : 'Lost',
      privateDetails: privateDetails.trim(),
      userId: req.user._id,
    });

    const publicItem = await Item.findById(item._id)
      .select('-privateDetails')
      .populate('userId', 'name');

    return res.status(201).json({
      message: `${type === 'found' ? 'Found' : 'Lost'} item reported successfully.`,
      item: publicItem,
    });
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(err);
  }
};

// GET /api/items
const getItems = async (req, res, next) => {
  try {
    const { search, category, location, type, status, limit } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.itemName = regex;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (location && location.trim()) {
      filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    if (type && ['lost', 'found'].includes(type)) {
      filter.type = type;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    const maxLimit = limit ? Math.min(Math.max(parseInt(limit, 10) || 50, 1), 100) : 100;

    const [items, total, lost, found] = await Promise.all([
      Item.find(filter)
        .select('-privateDetails')
        .populate('userId', 'name')
        .sort({ createdAt: -1 })
        .limit(maxLimit),
      Item.countDocuments(),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
    ]);

    return res.status(200).json({
      items,
      stats: { total, lost, found },
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/items/my-reports
const getMyReports = async (req, res, next) => {
  try {
    const items = await Item.find({ userId: req.user._id })
      .select('+privateDetails')
      .sort({ createdAt: -1 });

    return res.status(200).json({ items });
  } catch (err) {
    return next(err);
  }
};

// GET /api/items/:id
const getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id)
      .select('-privateDetails')
      .populate('userId', 'name');

    if (!item) {
      return res.status(404).json({ message: 'Item report not found.' });
    }

    return res.status(200).json({ item });
  } catch (err) {
    return next(err);
  }
};

// PUT /api/items/:id
const updateItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({ message: 'Item report not found.' });
    }

    const isOwner = item.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(403).json({ message: 'You are not authorized to update this report.' });
    }

    const { itemName, category, description, location, date, privateDetails, status } = req.body;

    if (itemName !== undefined) item.itemName = itemName.trim();
    if (category !== undefined) item.category = category;
    if (description !== undefined) item.description = description.trim();
    if (location !== undefined) item.location = location.trim();
    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return res.status(400).json({ message: 'Invalid date format.' });
      }
      item.date = parsedDate;
    }
    if (privateDetails !== undefined && privateDetails.trim()) {
      item.privateDetails = privateDetails.trim();
    }

    if (status !== undefined) {
      if (!ITEM_STATUSES.includes(status)) {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return res.status(400).json({ message: 'Invalid status value.' });
      }
      if (!isAdmin && status !== 'Returned') {
        if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
        return res.status(403).json({ message: 'Only admins can set arbitrary item statuses.' });
      }
      item.status = status;
    }

    if (req.file) {
      removeUploadedFile(item.image);
      item.image = `/uploads/${req.file.filename}`;
    }

    await item.save();

    const updated = await Item.findById(item._id)
      .select('-privateDetails')
      .populate('userId', 'name');

    return res.status(200).json({
      message: 'Item updated successfully.',
      item: updated,
    });
  } catch (err) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(err);
  }
};

// DELETE /api/items/:id
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item report not found.' });
    }

    const isOwner = item.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to delete this report.' });
    }

    removeUploadedFile(item.image);
    await Claim.deleteMany({ itemId: item._id });
    await item.deleteOne();

    return res.status(200).json({ message: 'Item report deleted successfully.' });
  } catch (err) {
    return next(err);
  }
};

// GET /api/items/:id/matches
const getItemMatches = async (req, res, next) => {
  try {
    const targetItem = await Item.findById(req.params.id)
      .select('-privateDetails')
      .populate('userId', 'name');

    if (!targetItem) {
      return res.status(404).json({ message: 'Item report not found.' });
    }

    const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';
    const candidates = await Item.find({
      _id: { $ne: targetItem._id },
      type: oppositeType,
      status: { $nin: ['Claimed', 'Returned'] },
    }).select('-privateDetails');

    const matches = findPossibleMatches(targetItem, candidates);

    return res.status(200).json({
      item: targetItem,
      matches,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createItem,
  getItems,
  getMyReports,
  getItemById,
  updateItem,
  deleteItem,
  getItemMatches,
};
