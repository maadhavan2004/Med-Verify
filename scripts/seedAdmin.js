// scripts/seedAdmin.js
// Run this ONCE to create your first admin account.
// Usage: node scripts/seedAdmin.js admin@example.com yourpassword123

const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const run = async () => {
  const email = process.argv[2];
  const password = process.argv[3];

  if (!email || !password) {
    console.log('Usage: node scripts/seedAdmin.js <email> <password>');
    process.exit(1);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      'INSERT INTO admins (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, passwordHash]
    );

    console.log('✅ Admin account created:', result.rows[0]);
  } catch (err) {
    console.error('❌ Failed to create admin:', err.message);
  } finally {
    process.exit(0);
  }
};

run();