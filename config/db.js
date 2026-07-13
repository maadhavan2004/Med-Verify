// config/db.js
// Sets up a connection pool to Supabase PostgreSQL

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // required for Supabase connections
  },
});

// Quick test on startup — logs whether the DB connection works
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    return;
  }
  console.log('✅ Database connected successfully');
  release(); // return the client back to the pool
});

module.exports = pool;