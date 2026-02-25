const { Pool } = require('pg');

const poolConfig = {
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  family: 4, // IPv4
  connectionTimeoutMillis: 30000, // 30s timeout for initial connection
  idleTimeoutMillis: 30000, // 30s before idle clients are closed
};

// For production environments like Supabase, Render, etc., SSL is required.
// For local development, it's usually disabled.
if (process.env.NODE_ENV === 'production') {
  poolConfig.ssl = {
    rejectUnauthorized: false
  };
}

const pool = new Pool(poolConfig);

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
};