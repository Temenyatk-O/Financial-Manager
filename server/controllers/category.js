//Contoller para manejar las categorias de ingresos y gastos
const db = require("../db");
//Funcion para obtener las categorias de ingresos y gastos
exports.getCategories = (req, res) => {
  const { type } = req.query;
  let query = "SELECT id, name, type FROM categories";
  const values = [];
  if (type) {
    query += " WHERE type = ?";
    values.push(type);
  }
  query += " ORDER BY type, name";

  db.query(query, values, (err, categories) => {
    if (err) {
      console.error("Error fetching categories:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while fetching categories.",
        error: err.message,
      });
    }
    res.json({ success: true, categories });
  });
};
//Funcion para añadir una nueva categoria de ingresos o gastos
exports.addCategory = (req, res) => {
  const { name, type } = req.body;
  if (!name || !type || (type !== "income" && type !== "expense")) {
    return res.status(400).json({
      success: false,
      message: "Category name and a valid type (income/expense) are required.",
    });
  }

  db.query(
    "INSERT INTO categories (name, type) VALUES (?, ?)",
    [name, type],
    (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY")
          return res.status(409).json({
            success: false,
            message: "Category with this name and type already exists.",
          });
        console.error("Error adding category:", err);
        return res.status(500).json({
          success: false,
          message: "Server error while adding category.",
          error: err.message,
        });
      }
      res.status(201).json({
        success: true,
        message: "Category added successfully!",
        categoryId: result.insertId,
      });
    }
  );
};
