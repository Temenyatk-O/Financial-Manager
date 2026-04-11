// Controlador de transacciones para manejar ingresos y gastos de usuarios
const db = require("../db");

// Añadir una nueva transacción
exports.addTransaction = (req, res) => {
  const { userId, categoryId, amount, description, date } = req.body;
  // Validar campos requeridos
  if (!userId || !categoryId || !amount || !date) {
    return res.status(400).json({
      success: false,
      message: "Missing required transaction fields.",
    });
  }
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res
      .status(400)
      .json({ success: false, message: "Amount must be a positive number." });
  }

  // Determinar si es ingreso o gasto
  db.query(
    "SELECT type FROM categories WHERE id = ?",
    [categoryId],
    (err, categoryRows) => {
      if (err) {
        console.error("Error fetching category type:", err);
        return res.status(500).json({
          success: false,
          message: "Server error while processing transaction.",
        });
      }
      if (categoryRows.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "Category not found." });
      }

      const categoryType = categoryRows[0].type;
      const balanceOperation = categoryType === "income" ? "+" : "-";

      // Empezar la transacción para guardar su atomicidad y seguridad
      db.beginTransaction((transactionErr) => {
        if (transactionErr) {
          console.error("Error starting transaction:", transactionErr);
          return res.status(500).json({
            success: false,
            message: "Server error: Could not start database transaction.",
          }); //Comrobar si falla la transacción
        }

        //Insertar la transacción
        const insertTransactionQuery = `
                INSERT INTO transactions (user_id, category_id, amount, description, date)
                VALUES (?, ?, ?, ?, ?);
            `;
        const insertTransactionValues = [
          userId,
          categoryId,
          parsedAmount,
          description,
          date,
        ];
        //Hacer rollback de transacción si falla la inserción
        db.query(
          insertTransactionQuery,
          insertTransactionValues,
          (insertErr, insertResult) => {
            if (insertErr) {
              db.rollback(() => {
                console.error(
                  "Error adding transaction, rolling back:",
                  insertErr
                );
                res.status(500).json({
                  success: false,
                  message: "Server error while adding transaction.",
                  error: insertErr.message,
                });
              });
              return;
            }

            if (insertResult.affectedRows === 0) {
              db.rollback(() => {
                res.status(500).json({
                  success: false,
                  message: "Failed to add transaction.",
                });
              });
              return;
            }

            // Actualizar el balance del usuario
            const updateBalanceQuery = `
                    INSERT INTO balances (user_id, current_balance)
                    VALUES (?, ?)
                    ON DUPLICATE KEY UPDATE current_balance = current_balance ${balanceOperation} ?;
                `;
            const updateBalanceValues = [userId, parsedAmount, parsedAmount];
            // Hacer rollback de transacción si falla la actualización del balance
            db.query(
              updateBalanceQuery,
              updateBalanceValues,
              (updateErr, updateResult) => {
                if (updateErr) {
                  db.rollback(() => {
                    console.error(
                      "Error updating balance, rolling back:",
                      updateErr
                    );
                    res.status(500).json({
                      success: false,
                      message:
                        "Transaction recorded, but failed to update balance.",
                    });
                  });
                  return;
                }

                db.commit((commitErr) => {
                  if (commitErr) {
                    db.rollback(() => {
                      console.error(
                        "Error committing transaction, rolling back:",
                        commitErr
                      );
                      res.status(500).json({
                        success: false,
                        message: "Transaction failed to commit.",
                      });
                    });
                    return;
                  }
                  res.status(201).json({
                    success: true,
                    message:
                      "Transaction added and balance updated successfully!",
                    transactionId: insertResult.insertId,
                  });
                });
              }
            );
          }
        );
      });
    }
  );
};

//Recoger todas las transacciones de un usuario
exports.getTransactionsByUserId = (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });
  }
  //Sql para recoger las transacciones de un usuario
  const query = `
        SELECT
            t.id, t.user_id, t.amount, t.description, t.date, t.created_at,
            c.name AS category_name, c.type AS category_type
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = ?
        ORDER BY t.date DESC, t.created_at DESC;
    `;
  //Hacer la consulta a la base de datos
  db.query(query, [userId], (err, transactions) => {
    if (err) {
      console.error("Error fetching transactions:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while fetching transactions.",
        error: err.message,
      });
    }
    res.json({ success: true, transactions });
  });
};

// Recoger los gastos de por categoria
exports.getSpendingBreakdown = (req, res) => {
  const { userId } = req.params;
  const { startDate, endDate } = req.query; //Filtrar por fecha

  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });
  }
  //Sql para recoger los gastos por categoria
  let query = `
        SELECT
            c.name AS category_name,
            SUM(t.amount) AS total_amount
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = ? AND c.type = 'expense'
    `;
  const values = [userId];

  if (startDate && endDate) {
    query += ` AND t.date BETWEEN ? AND ?`;
    values.push(startDate, endDate);
  }
  query += ` GROUP BY c.name ORDER BY total_amount DESC;`;
  //Hacer la consulta a la base de datos
  db.query(query, values, (err, data) => {
    if (err) {
      console.error("Error fetching spending breakdown:", err);
      return res.status(500).json({
        success: false,
        message: "Server error while fetching spending breakdown.",
        error: err.message,
      });
    }
    res.json({ success: true, data });
  });
};

//Recoger el balance actual de un usuario
exports.getUserBalance = (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });
  }
  // SQL para recoger el balance actual del usuario
  db.query(
    "SELECT current_balance FROM balances WHERE user_id = ?",
    [userId],
    (err, rows) => {
      if (err) {
        console.error("Error fetching user balance:", err);
        return res.status(500).json({
          success: false,
          message: "Server error while fetching balance.",
          error: err.message,
        });
      }
      const balance =
        rows.length > 0 ? parseFloat(rows[0].current_balance) : 0.0;
      res.json({ success: true, balance });
    }
  );
};

// Borrar todas las transacciones de un usuario
exports.deleteAllTransactionsForUser = (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });
  }

  db.beginTransaction((transactionErr) => {
    if (transactionErr) {
      console.error(
        "Error starting transaction for deleteAllTransactions:",
        transactionErr
      );
      return res.status(500).json({
        success: false,
        message: "Server error: Could not start database transaction.",
      });
    }
    //Borrar todas las transacciones
    db.query(
      "DELETE FROM transactions WHERE user_id = ?",
      [userId],
      (err, result) => {
        if (err) {
          db.rollback(() => {
            console.error("Error deleting all transactions for user:", err);
            res.status(500).json({
              success: false,
              message: "Server error while deleting transactions.",
              error: err.message,
            });
          });
          return;
        }

        // Poner el balance de usuario a 0
        db.query(
          "UPDATE balances SET current_balance = 0.00 WHERE user_id = ?",
          [userId],
          (balanceErr, balanceResult) => {
            if (balanceErr) {
              db.rollback(() => {
                console.error(
                  "Error resetting balance after deleting transactions:",
                  balanceErr
                );
                res.status(500).json({
                  success: false,
                  message: "Transactions deleted, but failed to reset balance.",
                });
              });
              return;
            }
            //Realizar la transacción
            db.commit((commitErr) => {
              if (commitErr) {
                db.rollback(() => {
                  console.error(
                    "Error committing transaction for deleteAllTransactions:",
                    commitErr
                  );
                  res.status(500).json({
                    success: false,
                    message: "Transaction failed to commit.",
                  });
                });
                return;
              }
              res.json({
                success: true,
                message: `Deleted ${result.affectedRows} transactions and reset balance for user ${userId}.`,
              });
            });
          }
        );
      }
    );
  });
};

// Boorrar los gastos de un usuario
exports.deleteExpenseTransactionsForUser = (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });
  }

  // Calcular el total de gastos
  db.query(
    `
        SELECT SUM(t.amount) AS total_expenses
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = ? AND c.type = 'expense';
    `,
    [userId],
    (sumErr, sumRows) => {
      if (sumErr) {
        console.error("Error calculating total expenses for deletion:", sumErr);
        return res.status(500).json({
          success: false,
          message: "Server error calculating expenses.",
        });
      }
      const totalExpenses = sumRows[0].total_expenses || 0;
      //Empezar la transacción para borrar los gastos
      db.beginTransaction((transactionErr) => {
        if (transactionErr) {
          console.error(
            "Error starting transaction for deleteExpenseTransactions:",
            transactionErr
          );
          return res.status(500).json({
            success: false,
            message: "Server error: Could not start database transaction.",
          });
        }

        // Borrar las transacciones de gastos
        db.query(
          `
                DELETE t FROM transactions t
                JOIN categories c ON t.category_id = c.id
                WHERE t.user_id = ? AND c.type = 'expense';
            `,
          [userId],
          (deleteErr, deleteResult) => {
            if (deleteErr) {
              db.rollback(() => {
                console.error(
                  "Error deleting expense transactions:",
                  deleteErr
                );
                res.status(500).json({
                  success: false,
                  message: "Server error while deleting expense transactions.",
                  error: deleteErr.message,
                });
              });
              return;
            }

            // Actualizar el balance del usuario
            db.query(
              "UPDATE balances SET current_balance = current_balance + ? WHERE user_id = ?",
              [totalExpenses, userId],
              (balanceErr, balanceResult) => {
                if (balanceErr) {
                  db.rollback(() => {
                    console.error(
                      "Error updating balance after deleting expenses:",
                      balanceErr
                    );
                    res.status(500).json({
                      success: false,
                      message:
                        "Expense transactions deleted, but failed to update balance.",
                    });
                  });
                  return;
                }
                // Realizar la transacción
                db.commit((commitErr) => {
                  if (commitErr) {
                    db.rollback(() => {
                      console.error(
                        "Error committing transaction for deleteExpenseTransactions:",
                        commitErr
                      );
                      res.status(500).json({
                        success: false,
                        message: "Transaction failed to commit.",
                      });
                    });
                    return;
                  }
                  res.json({
                    success: true,
                    message: `Deleted ${deleteResult.affectedRows} expense transactions and updated balance for user ${userId}.`,
                  });
                });
              }
            );
          }
        );
      });
    }
  );
};

// Resetear el balance de un usuario a 0
exports.resetUserBalance = (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res
      .status(400)
      .json({ success: false, message: "User ID is required." });
  }
  // SQL para actualizar el balance a 0
  db.query(
    "UPDATE balances SET current_balance = 0.00 WHERE user_id = ?",
    [userId],
    (err, result) => {
      if (err) {
        console.error("Error resetting user balance:", err);
        return res.status(500).json({
          success: false,
          message: "Server error while resetting balance.",
          error: err.message,
        });
      }
      if (result.affectedRows > 0) {
        res.json({
          success: true,
          message: `User balance reset to 0.00 for user ${userId}.`,
        });
      } else {
        res.status(404).json({
          success: false,
          message: "User balance not found or no changes made.",
        });
      }
    }
  );
};
