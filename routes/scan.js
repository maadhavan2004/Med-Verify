// routes/scan.js
// Defines the scan-related endpoints

const express = require('express');
const router = express.Router();
const { logScan, getScanStatus } = require('../controllers/scanController');

// POST /api/scan/:qrCode  -> logs a new scan
router.post('/:qrCode', logScan);

// GET /api/scan/:qrCode/status -> view scan history without logging a new one
router.get('/:qrCode/status', getScanStatus);

module.exports = router;