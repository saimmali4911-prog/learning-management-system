const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",       
  host: "localhost",
  database: "pucit_lms",  
  password: "S@im4ali3", 
  port: 5432
});

pool.connect()
  .then(() => console.log(" PostgreSQL Connected Successfully"))
  .catch(err => console.error(" Connection Error", err));

module.exports = pool;
