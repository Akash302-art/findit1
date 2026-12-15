const express = require('express');
const {
  getDashboard,
  getUsers,
  getItems,
  getClaims,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.get('/items', getItems);
router.get('/claims', getClaims);

module.exports = router;
