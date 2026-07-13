// controllers/adminController.js
// Admin-only actions: view/approve/reject manufacturers, delete batches

const pool = require('../config/db');

// GET /api/admin/manufacturers
// Returns every manufacturer, newest first (admin sees all statuses)
const getAllManufacturers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, license_no, email, status, created_at
       FROM manufacturers ORDER BY created_at DESC`
    );
    res.json({ manufacturers: result.rows });
  } catch (err) {
    console.error('Error fetching manufacturers:', err.message);
    res.status(500).json({ error: 'Server error while fetching manufacturers' });
  }
};

// PUT /api/admin/manufacturers/:id/approve
const approveManufacturer = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `UPDATE manufacturers SET status = 'approved' WHERE id = $1
       RETURNING id, name, email, status`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }
    res.json({ message: 'Manufacturer approved', manufacturer: result.rows[0] });
  } catch (err) {
    console.error('Error approving manufacturer:', err.message);
    res.status(500).json({ error: 'Server error while approving manufacturer' });
  }
};

// PUT /api/admin/manufacturers/:id/reject
const rejectManufacturer = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `UPDATE manufacturers SET status = 'rejected' WHERE id = $1
       RETURNING id, name, email, status`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }
    res.json({ message: 'Manufacturer rejected', manufacturer: result.rows[0] });
  } catch (err) {
    console.error('Error rejecting manufacturer:', err.message);
    res.status(500).json({ error: 'Server error while rejecting manufacturer' });
  }
};

// GET /api/admin/batches
// Admin oversight: see every batch across every manufacturer
const getAllBatchesForAdmin = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, m.name AS manufacturer_name
       FROM batches b
       JOIN manufacturers m ON b.manufacturer_id = m.id
       ORDER BY b.created_at DESC`
    );
    res.json({ batches: result.rows });
  } catch (err) {
    console.error('Error fetching batches:', err.message);
    res.status(500).json({ error: 'Server error while fetching batches' });
  }
};

// DELETE /api/admin/batches/:id
const deleteBatch = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM batches WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    res.json({ message: 'Batch and all its medicines/scans deleted' });
  } catch (err) {
    console.error('Error deleting batch:', err.message);
    res.status(500).json({ error: 'Server error while deleting batch' });
  }
};

module.exports = {
  getAllManufacturers,
  approveManufacturer,
  rejectManufacturer,
  getAllBatchesForAdmin,
  deleteBatch,
};