// routes/admin.js
const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const {
  getAllManufacturers,
  approveManufacturer,
  rejectManufacturer,
  getAllBatchesForAdmin,
  deleteBatch,
} = require('../controllers/adminController');

// Every route below requires a valid token AND role === 'admin'
router.use(verifyToken, requireRole('admin'));

router.get('/manufacturers', getAllManufacturers);
router.put('/manufacturers/:id/approve', approveManufacturer);
router.put('/manufacturers/:id/reject', rejectManufacturer);

router.get('/batches', getAllBatchesForAdmin);
router.delete('/batches/:id', deleteBatch);

module.exports = router;