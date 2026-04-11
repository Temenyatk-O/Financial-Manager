//Aplicacion de servidor
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();
// Rutas predefenidas
const db = require("./db");
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const goalRoutes = require("./routes/goalRoutes");

const app = express();
const port = process.env.PORT || 5000;

//Use de middleware para la correcta conexión de lado servidor al lado cliente
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(bodyParser.json());

// Creacion de url para comprobacion de conexión a la base de datos
app.get("/api/ping-db", (req, res) => {
  db.query("SELECT 1 AS solution", (err, results) => {
    if (err) {
      console.error("Database connection error:", err);
      res
        .status(500)
        .json({
          success: false,
          message: "Database connection failed.",
          error: err.message,
        });
    } else {
      res.json({
        success: true,
        message: "Database connected!",
        solution: results[0].solution,
      });
    }
  });
});

// Montar rutas para su uso en la aplicación
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/goals", goalRoutes);

//Captura de errores
app.use((err, res) => {
  console.error(err.stack);
  res.status(500).send("Something broke!");
});

// Aranque de servidor
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
