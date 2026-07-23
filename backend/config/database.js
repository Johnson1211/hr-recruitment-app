const { Sequelize } = require('sequelize');
const pg = require('pg');
const path = require('path');
require('dotenv').config();

let sequelize;

const defaultDbUrl = 'postgresql://postgres.jexunkeezdokyrlehcue:HrRecruitPass2026!@aws-0-us-east-1.pooler.supabase.com:6543/postgres';
const connectionUrl = process.env.DATABASE_URL || (process.env.VERCEL || process.env.NODE_ENV === 'production' ? defaultDbUrl : null);

if (connectionUrl) {
  sequelize = new Sequelize(connectionUrl, {
    dialect: 'postgres',
    dialectModule: pg,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
} else if (process.env.USE_LOCAL_POSTGRES === 'true') {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'hr_recruitment',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'password',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false,
    }
  );
} else {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../dev.sqlite'),
    logging: false
  });
}

module.exports = sequelize;
