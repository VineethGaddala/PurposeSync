const { Pool } = require('pg');

let poolConfig;

// Prioritize using a connection string from an environment variable (e.g., DATABASE_URL).
// This is the recommended method for services like Supabase, Render, Heroku, etc.,
// as it correctly configures the connection, especially when using a connection pooler.
if (process.env.DATABASE_URL) {
  poolConfig = {
    connectionString: process.env.DATABASE_URL,
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    family: 4, // IPv4
  };
} else {
  // Fallback to individual environment variables for local development or other setups.
  poolConfig = {
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    family: 4, // IPv4
  };
}

// For production environments, SSL is almost always required.
// This will be added to the config whether it's from a connection string or individual parts.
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