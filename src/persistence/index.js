if (process.env.DB_HOST || process.env.DATABASE_URL || process.env.MYSQL_HOST) module.exports = require('./mysql');
else module.exports = require('./sqlite');
