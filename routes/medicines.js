// routes/medicines.js
const express = require('express');
const router = express.Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const { generateMedicines, createBatch, getAllBatches } = require('../controllers/medicineController');

// All manufacturer routes below require a valid, logged-in manufacturer
router.use(verifyToken, requireRole('manufacturer'));

router.get('/batches', getAllBatches);
router.post('/batch', createBatch);
router.post('/generate', generateMedicines);

module.exports = router;