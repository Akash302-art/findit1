const express = require('express');
const {
  createClaim,
  getMyClaims,
  getReceivedClaims,
  updateClaimStatus,
} = require('../controllers/claimController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createClaim);
router.get('/my-claims', getMyClaims);
router.get('/received', getReceivedClaims);
router.put('/:id/status', updateClaimStatus);

module.exports = router;
