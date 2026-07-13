// controllers/medicineController.js
// Handles the logic for generating unique QR codes for a batch of medicines

const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const pool = require('../config/db');

// GET /api/medicines/batches
// Returns every batch registered so far, newest first
const getAllBatches = async (req, res) => {
  const manufacturer_id = req.user.id; // only show this manufacturer's own batches
  try {
    const result = await pool.query(
      'SELECT * FROM batches WHERE manufacturer_id = $1 ORDER BY created_at DESC',
      [manufacturer_id]
    );
    res.json({ batches: result.rows });
  } catch (err) {
    console.error('Error fetching batches:', err.message);
    res.status(500).json({ error: 'Server error while fetching batches' });
  }
};

// POST /api/medicines/batch
// Body: { "manufacturer_id": 1, "medicine_name": "Amoxicillin 250mg", "batch_no": "BATCH-B456", "mfg_date": "2026-02-01", "expiry_date": "2028-02-01" }
const createBatch = async (req, res) => {
  const { medicine_name, batch_no, mfg_date, expiry_date } = req.body;
  const manufacturer_id = req.user.id; // comes from the verified JWT, not the request body

  if (!medicine_name || !batch_no || !mfg_date || !expiry_date) {
    return res.status(400).json({
      error: 'medicine_name, batch_no, mfg_date, and expiry_date are all required',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO batches (manufacturer_id, medicine_name, batch_no, mfg_date, expiry_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [manufacturer_id, medicine_name, batch_no, mfg_date, expiry_date]
    );

    res.status(201).json({
      message: 'Batch created successfully',
      batch: result.rows[0],
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'This batch number already exists for this manufacturer' });
    }
    console.error('Error creating batch:', err.message);
    res.status(500).json({ error: 'Server error while creating batch' });
  }
};

// POST /api/medicines/generate
// Body: { "batch_id": 1, "quantity": 5 }
const generateMedicines = async (req, res) => {
  const { batch_id, quantity } = req.body;

  // Basic validation
  if (!batch_id || !quantity) {
    return res.status(400).json({ error: 'batch_id and quantity are required' });
  }

  if (quantity > 100) {
    return res.status(400).json({ error: 'Max 100 QR codes per request (demo limit)' });
  }

  try {
    // Confirm the batch exists AND belongs to the logged-in manufacturer
    const batchCheck = await pool.query(
      'SELECT * FROM batches WHERE id = $1 AND manufacturer_id = $2',
      [batch_id, req.user.id]
    );

    if (batchCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Batch not found, or it does not belong to your account' });
    }

    const generatedMedicines = [];

    // Generate 'quantity' number of unique QR codes
    for (let i = 0; i < quantity; i++) {
      const qrCode = `QR-${uuidv4()}`; // unique string, e.g. QR-9f8e7d6c-...

      // Save this unique code to the database
      const result = await pool.query(
        'INSERT INTO medicines (batch_id, qr_code) VALUES ($1, $2) RETURNING *',
        [batch_id, qrCode]
      );

      // Convert the code into an actual scannable QR image (base64 PNG)
      const qrImage = await QRCode.toDataURL(qrCode);

      generatedMedicines.push({
        id: result.rows[0].id,
        qr_code: qrCode,
        qr_image: qrImage, // this is what you'd print on the medicine strip
      });
    }

    res.status(201).json({
      message: `${quantity} QR codes generated successfully`,
      batch: batchCheck.rows[0],
      medicines: generatedMedicines,
    });
  } catch (err) {
    console.error('Error generating medicines:', err.message);
    res.status(500).json({ error: 'Server error while generating QR codes' });
  }
};

module.exports = { generateMedicines, createBatch, getAllBatches };