//Conexión a la base de datos MySQL
const mysql = require("mysql2");
require("dotenv").config();
//Pasar los datos de .env de la base de datos
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
//Comprobar la conexión a la base de datos
db.connect((err) => {
  if (err) {
    console.error(" MySQL connection failed:", err);
  } else {
    console.log("Connected to MySQL database");
  }
});
//Exportar la conexión a la base de datos para su uso en otras partes de la aplicación
module.exports = db;
