//Las rutas para manejar los ahorros de los usuarios
const express = require("express");
const router = express.Router();
const goalController = require("../controllers/goal");

router.post("/add", goalController.addGoal); //Enviar datos
router.get("/:userId", goalController.getGoalsByUserId); //Recibir datos
router.put("/:goalId", goalController.updateGoal); //Actualizar datos
router.delete("/:goalId", goalController.deleteGoal); //Borrar datos especificos
router.delete("/user/:userId", goalController.deleteAllGoalsForUser); //Borrar todos los datos

module.exports = router;
