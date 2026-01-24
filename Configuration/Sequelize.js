import { Sequelize } from 'sequelize';

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: 'mssql',
    dialectOptions: {
        options: {
            encrypt: false,
            trustServerCertificate: true
        }
    },
    logging: (data) => { console.log('Sequelize Log:', data); }
})

/** @type {Sequelize} */
export default sequelize;

/*
pool: {
    max: 10,       // Maximum number of connections in pool
    min: 0,        // Minimum number of connections in pool
    acquire: 30000, // Maximum time (ms) to try to get connection before error
    idle: 10000    // Maximum time (ms) a connection can be idle before being released
  },
   */