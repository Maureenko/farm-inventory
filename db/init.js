require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function init() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

  try {
    console.log('📦 Creating tables...');
    await pool.query(schema);
    console.log('✅ Schema applied.');

    console.log('🌱 Seeding data...');
    await pool.query(seed);
    console.log('✅ Seed data inserted.');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

init();
