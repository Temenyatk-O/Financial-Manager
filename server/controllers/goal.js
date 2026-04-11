//Controller para gestionar las metas de los usuarios
const db = require("../db");
//Funcion para añadir una nueva meta y controlar errores comunes
exports.addGoal = (req, res) => {
  const {
    userId,
    name,
    targetAmount,
    currentAmount = 0,
    monthlyContribution,
    deadline,
  } = req.body;
  if (!userId || !name || targetAmount === undefined || targetAmount === null)
    return res.status(400).json({
      success: false,
      message: "Missing required goal fields: userId, name, targetAmount.",
    });
  if (isNaN(parseFloat(targetAmount)) || parseFloat(targetAmount) <= 0)
    return res.status(400).json({
      success: false,
      message: "Target amount must be a positive number.",
    });
  if (
    currentAmount !== undefined &&
    (isNaN(parseFloat(currentAmount)) || parseFloat(currentAmount) < 0)
  )
    return res.status(400).json({
      success: false,
      message: "Current amount must be a non-negative number.",
    });
  if (
    monthlyContribution !== undefined &&
    monthlyContribution !== null &&
    (isNaN(parseFloat(monthlyContribution)) ||
      parseFloat(monthlyContribution) < 0)
  )
    return res.status(400).json({
      success: false,
      message: "Monthly contribution must be a non-negative number or null.",
    });
  if (deadline && !Date.parse(deadline))
    return res
      .status(400)
      .json({ success: false, message: "Invalid deadline date format." });

  const query = `
        INSERT INTO goals (user_id, name, target_amount, current_amount, monthly_contribution, deadline)
        VALUES (?, ?, ?, ?, ?, ?);
    `;
  const values = [
    userId,
    name,
    parseFloat(targetAmount),
    parseFloat(currentAmount),
    monthlyContribution ? parseFloat(monthlyContribution) : null,
    deadline,
  ];
  //Ejecutar la consulta para añadir la meta
  db.query(query, values, (err, result) => {
    if (err) {
      console.error("Error adding goal:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while adding goal.",
        error: err.message,
      });
    }
    if (result.affectedRows > 0) {
      res.status(201).json({
        success: true,
        message: "Goal added successfully!",
        goalId: result.insertId,
      });
    } else {
      res.status(500).json({ success: false, message: "Failed to add goal." });
    }
  });
};
//Funcion para obtener las metas de un usuario
exports.getGoalsByUserId = (req, res) => {
  const { userId } = req.params;
  if (!userId)
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });

  const query = `
        SELECT id, name, target_amount, current_amount, monthly_contribution, deadline, created_at
        FROM goals
        WHERE user_id = ?
        ORDER BY created_at DESC;
    `;
  //Ejecutar la consulta
  db.query(query, [userId], (err, goals) => {
    if (err) {
      console.error("Error fetching goals:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while fetching goals.",
        error: err.message,
      });
    }
    res.json({ success: true, goals });
  });
};
//Funcion para actualizar las metas de un usuario
exports.updateGoal = (req, res) => {
  const { goalId } = req.params;
  const { name, targetAmount, currentAmount, monthlyContribution, deadline } =
    req.body;
  if (!goalId)
    return res
      .status(400)
      .json({ success: false, message: "Goal ID is required." });

  const updates = [];
  const values = [];
  //Si cambia el estado de saldo actualiza automicamente el saldo de la meta
  if (name) {
    updates.push("name = ?");
    values.push(name);
  }
  if (targetAmount !== undefined && targetAmount !== null) {
    if (isNaN(parseFloat(targetAmount)) || parseFloat(targetAmount) <= 0)
      return res.status(400).json({
        success: false,
        message: "Target amount must be a positive number.",
      });
    updates.push("target_amount = ?");
    values.push(parseFloat(targetAmount));
  }
  if (currentAmount !== undefined && currentAmount !== null) {
    if (isNaN(parseFloat(currentAmount)) || parseFloat(currentAmount) < 0)
      return res.status(400).json({
        success: false,
        message: "Current amount must be a non-negative number.",
      });
    updates.push("current_amount = ?");
    values.push(parseFloat(currentAmount));
  }
  if (monthlyContribution !== undefined) {
    if (
      monthlyContribution !== null &&
      (isNaN(parseFloat(monthlyContribution)) ||
        parseFloat(monthlyContribution) < 0)
    )
      return res.status(400).json({
        success: false,
        message: "Monthly contribution must be a non-negative number or null.",
      });
    updates.push("monthly_contribution = ?");
    values.push(monthlyContribution ? parseFloat(monthlyContribution) : null);
  }
  if (deadline !== undefined) {
    if (deadline !== null && !Date.parse(deadline))
      return res
        .status(400)
        .json({ success: false, message: "Invalid deadline date format." });
    updates.push("deadline = ?");
    values.push(deadline);
  }

  if (updates.length === 0)
    return res
      .status(400)
      .json({ success: false, message: "No fields provided for update." });

  const query = `UPDATE goals SET ${updates.join(", ")} WHERE id = ?;`;
  values.push(goalId);
  //Ejecutar la consulta para actualizar la meta
  db.query(query, values, (err, result) => {
    if (err) {
      console.error("Error updating goal:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while updating goal.",
        error: err.message,
      });
    }
    if (result.affectedRows > 0) {
      res.json({ success: true, message: "Goal updated successfully!" });
    } else {
      res.status(404).json({
        success: false,
        message: "Goal not found or no changes made.",
      });
    }
  });
};
//Funcion para eliminar una meta de un usuario
exports.deleteGoal = (req, res) => {
  const { goalId } = req.params;
  if (!goalId)
    return res
      .status(400)
      .json({ success: false, message: "Goal ID is required." });

  db.query("DELETE FROM goals WHERE id = ?", [goalId], (err, result) => {
    if (err) {
      console.error("Error deleting goal:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while deleting goal.",
        error: err.message,
      });
    }
    if (result.affectedRows > 0) {
      res.json({ success: true, message: "Goal deleted successfully!" });
    } else {
      res.status(404).json({ success: false, message: "Goal not found." });
    }
  });
};

//Funcion para borrar todas las metas de un usuario
exports.deleteAllGoalsForUser = (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });
  }

  db.query("DELETE FROM goals WHERE user_id = ?", [userId], (err, result) => {
    if (err) {
      console.error("Error deleting all goals for user:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while deleting goals.",
        error: err.message,
      });
    }
    res.json({
      success: true,
      message: `Deleted ${result.affectedRows} goals for user ${userId}.`,
    });
  });
};
