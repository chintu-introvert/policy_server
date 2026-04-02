const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      // Allow zero dates already in the DB (0000-00-00 00:00:00)
      // so ALTER TABLE doesn't fail on existing rows
      dateStrings: true,
      typeCast: true
    },
    define: {
      // Use a permissive sql_mode to avoid ER_TRUNCATED_WRONG_VALUE
    }
  }
);

// Set permissive SQL mode after connecting to allow zero dates
const setSqlMode = async () => {
  try {
    await sequelize.query("SET GLOBAL sql_mode = 'ALLOW_INVALID_DATES,NO_ENGINE_SUBSTITUTION';");
    await sequelize.query("SET SESSION sql_mode = 'ALLOW_INVALID_DATES,NO_ENGINE_SUBSTITUTION';");
  } catch (e) {
    // Fallback: session-only if no SUPER privilege
    try {
      await sequelize.query("SET SESSION sql_mode = 'ALLOW_INVALID_DATES,NO_ENGINE_SUBSTITUTION';");
    } catch (err) {
      console.warn('Could not set sql_mode, proceeding anyway...');
    }
  }
};

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Connected via Sequelize!');
    // Set permissive SQL mode BEFORE syncing to handle existing zero-date rows
    await setSqlMode();
    await sequelize.sync({ alter: true });
    console.log('✅ Tables synced!');
  } catch (error) {
    console.error('❌ DB Connection Failed:', error);
  }
};

module.exports = { sequelize, connectDB };