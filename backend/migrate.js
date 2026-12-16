const fs = require('fs');
const path = require('path');
const { pool } = require('./config/db');

const migrate = async () => {
  try {
    const filename = process.argv[2] || '../airline_booking_db.sql';
    console.log(`Running schema migration: ${filename}...`);
    const schemaPath = path.join(__dirname, filename);
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    await pool.query(schema);
    console.log('Migration successful!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

migrate();
