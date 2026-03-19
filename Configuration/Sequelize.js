import { Sequelize } from 'sequelize';

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
 port: process.env.DB_PORT,
    dialect: 'mysql',
    dialectOptions: {
        //  multipleStatements:true,
        options: {
            encrypt: true,
            trustServerCertificate: true
        }
    },
    logging: (data) => { console.log('Sequelize Log:', data); }
})
async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully!');
        console.log(`   Host: ${process.env.DB_HOST}`);
        console.log(`   Database: ${process.env.DB_NAME}`);
        console.log(`   User: ${process.env.DB_USER}`);
    } catch (error) {
        console.error('❌ Unable to connect to the database:');
        console.error(`   Error: ${error.message}`);
        console.log(`   Host: ${process.env.DB_HOST}`);
        console.log(`   Database: ${process.env.DB_NAME}`);
        console.log(`   User: ${process.env.DB_USER}`);
        process.exit(1); 
    }
}


testConnection();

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