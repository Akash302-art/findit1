const express = require('express');
const {
  createItem,
  getItems,
  getMyReports,
  getItemById,
  updateItem,
  deleteItem,
  getItemMatches,
} = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.route('/')
  .get(getItems)
  .post(protect, upload.single('image'), createItem);

// Must be declared before /:id
router.get('/my-reports', protect, getMyReports);

router.get('/:id/matches', getItemMatches);

router.route('/:id')
  .get(getItemById)
  .put(protect, upload.single('image'), updateItem)
  .delete(protect, deleteItem);

module.exports = router;
