const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Policy = sequelize.define('Policy', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  premium: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  coverage: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  duration: {
    type: DataTypes.STRING
  },
  eligibility: {
    type: DataTypes.STRING
  },
  benefits: {
    type: DataTypes.TEXT,
    get() {
      const val = this.getDataValue('benefits');
      return val ? JSON.parse(val) : [];
    },
    set(val) {
      this.setDataValue('benefits', JSON.stringify(val));
    }
  }
}, {
  tableName: 'policies',
  timestamps: true
});

module.exports = Policy;