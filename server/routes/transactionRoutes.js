//Las rutas para manejar las transacciones de los usuarios
const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction');

router.post('/add', transactionController.addTransaction);//Enviar datos
router.get('/user/:userId', transactionController.getTransactionsByUserId);//Recibir datos
router.get('/user/:userId/spending', transactionController.getSpendingBreakdown);//Obtener datos de gastos
router.get('/user/:userId/balance', transactionController.getUserBalance);//Obtener el balance del usuario
router.delete('/user/:userId', transactionController.deleteAllTransactionsForUser);//Borrar todas las transacciones de un usuario
router.delete('/user/:userId/expenses', transactionController.deleteExpenseTransactionsForUser);// Borrar todos los gastos de un usuario
router.put('/user/:userId/balance/reset', transactionController.resetUserBalance);// Restablecer el balance del usuario

module.exports = router;