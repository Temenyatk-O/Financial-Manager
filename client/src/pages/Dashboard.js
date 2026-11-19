import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title as ChartTitle,
} from "chart.js";
import TransactionList from "../components/TransactionList";
import AddTransactionForm from "../components/AddTransactionForm";
import GoalsList from "../components/GoalsList";
import AddGoalForm from "../components/AddGoalForm";
import ConfirmationModal from "../components/ConfirmationModal";
//Registrar los componentes de Chart.js

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  ChartTitle
);

//El componente Dashboard es la pagina principal del usuario, donde se muestra su balance, transacciones y metas financieras
const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [spendingData, setSpendingData] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [setRefreshTrigger] = useState(0);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [confirmMessage, setConfirmMessage] = useState("");

  const navigate = useNavigate();
  //Función para manejar el cierre de sesión del usuario y rediregirigirlo a la página de inicio
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };
  //Efecto para cargar los datos del usuario desde localStorage al iniciar el componente si existen
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUserData(parsedUser);
      } catch (error) {
        console.error("Failed to parse user data from localStorage:", error);
      }
    } else {
      navigate("/");
    }
    setLoading(false);
  }, [navigate]);
  // Función para obtener todos los datos del usuario, incluyendo balance, transacciones, gastos y metas financieras
  const fetchAllUserData = useCallback(() => {
    if (!userData || !userData.id) {
      return;
    }
    setMessage("");

    //Recibir el balance actual del usuario del servidor
    fetch(`http://localhost:5000/api/transactions/user/${userData.id}/balance`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCurrentBalance(parseFloat(data.balance));
        } else {
          console.error("Failed to fetch balance:", data.message);
          setCurrentBalance(0);
        }
      })
      .catch((err) => {
        console.error("Network error fetching balance:", err);
        setMessage("Network error fetching balance.");
        setCurrentBalance(0);
      });

    //Recibir las transacciones del usuario del servidor
    fetch(`http://localhost:5000/api/transactions/user/${userData.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setTransactions(data.transactions);
        } else {
          console.error("Failed to fetch transactions:", data.message);
          setTransactions([]);
        }
      })
      .catch((err) => {
        console.error("Network error fetching transactions:", err);
        setMessage("Network error fetching transactions.");
        setTransactions([]);
      });

    //Recibir los gastos del usuario del servidor
    fetch(`http://localhost:5000/api/transactions/user/${userData.id}/spending`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSpendingData(data.data);
        } else {
          console.error("Failed to fetch spending breakdown:", data.message);
          setSpendingData([]);
        }
      })
      .catch((err) => {
        console.error("Network error fetching spending breakdown:", err);
        setMessage("Network error fetching spending breakdown.");
        setSpendingData([]);
      });

    //Recibir las metas financieras del usuario del servidorr
    fetch(`http://localhost:5000/api/goals/${userData.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setGoals(data.goals);
        } else {
          console.error("Failed to fetch goals:", data.message);
          setGoals([]);
        }
      })
      .catch((err) => {
        console.error("Network error fetching goals:", err);
        setMessage("Network error fetching goals.");
        setGoals([]);
      });
  }, [userData, ]);

  useEffect(() => {
    fetchAllUserData();
  }, [fetchAllUserData]);

  const handleDataRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  // Función para manejar la eliminación de datos del usuario, como transacciones, metas y balance
  const handleClearData = async (
    endpoint,
    successMsg,
    errorMsg,
    method = "DELETE"
  ) => {
    if (!userData || !userData.id) {
      setMessage("User not logged in.");
      return;
    }
    try {
      const response = await fetch(endpoint, {
        method: method,
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to clear data.");
      }
      const data = await response.json();
      setMessage(data.message || successMsg);
      handleDataRefresh();
    } catch (error) {
      setMessage(error.message || errorMsg);
      console.error("Clear data error:", error);
    } finally {
      setShowConfirmModal(false); //Cerrar el componente de aviso aviso
    }
  };
  // Función para abrir el confirmación antes de realizar acciones de borrar los datos
  const openConfirmModal = (action, title, message) => {
    setConfirmAction(() => action);
    setConfirmTitle(title);
    setConfirmMessage(message);
    setShowConfirmModal(true);
  };

  if (loading || !userData) {
    return <p style={styles.loadingText}>Loading user data...</p>;
  }
  //Funciones para crear los graficos
  const balanceChartData = {
    labels: ["Current Balance"],
    datasets: [
      {
        data: [currentBalance],
        backgroundColor: [
          currentBalance < 0
            ? styles.errorColor.color
            : styles.successColor.color,
        ],
        borderColor: [currentBalance < 0 ? "#d32f2f" : "#388E3C"],
        borderWidth: 1,
      },
    ],
  };
  const balanceChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: "Your Current Balance",
        color: styles.textLight.color,
      },
    },
    scales: {
      x: {
        ticks: { color: styles.textLight.color },
        grid: { color: styles.borderColor.border },
      },
      y: {
        ticks: { color: styles.textLight.color },
        grid: { color: styles.borderColor.border },
      },
    },
  };

  const pieChartData = {
    labels: spendingData.map((item) => item.category_name),
    datasets: [
      {
        data: spendingData.map((item) => item.total_amount),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF9900",
          "#C9CBCE",
          "#A1D9D6",
          "#B39DDB",
          "#FBC02D",
          "#D4E157",
          "#81C784",
        ],
        hoverBackgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF9900",
          "#C9CBCE",
          "#A1D9D6",
          "#B39DDB",
          "#FBC02D",
          "#D4E157",
          "#81C784",
        ],
        borderWidth: 1,
      },
    ],
  };
  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "right",
        labels: {
          color: styles.textLight.color,
        },
      },
      title: {
        display: true,
        text: "Spending Breakdown",
        color: styles.textLight.color,
      },
    },
  };

  // Renderizar el componente Dashboard con todos los datos del usuario, incluyendo balance, transacciones, metas financieras y graficos
  return (
    <Layout>
      <div style={styles.dashboard}>
        <h2 style={styles.title}>
          Welcome, {userData.name || userData.email}!
        </h2>
        <p style={styles.welcome}>Your Financial Overview</p>

        {message && (
          <div
            style={{
              ...styles.message,
              color: message.includes("Error")
                ? styles.errorColor.color
                : styles.successColor.color,
            }}
          >
            {message}
          </div>
        )}

        {/* Balance del ususario */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Overall Balance</h3>
          <p
            style={{
              ...styles.balanceAmount,
              color:
                currentBalance < 0
                  ? styles.errorColor.color
                  : styles.successColor.color,
            }}
          >
            ${currentBalance.toFixed(2)}
          </p>
          <div style={styles.chartContainer}>
            <Bar data={balanceChartData} options={balanceChartOptions} />
          </div>
        </div>

        {/* Grafico de gastos del usuarios*/}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Spending by Category</h3>
          {spendingData.length > 0 ? (
            <div style={styles.chartContainer}>
              <Pie data={pieChartData} options={pieChartOptions} />
            </div>
          ) : (
            <p style={styles.textMuted}>No spending data to display yet.</p>
          )}
        </div>

        {/*Muestra de transaciones del usuario*/}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Add New Transaction</h3>
          <button
            onClick={() => setShowTransactionForm(!showTransactionForm)}
            style={styles.toggleFormButton}
          >
            {showTransactionForm ? "Hide Form" : "Show Form"}
          </button>
          {showTransactionForm && (
            <AddTransactionForm
              userId={userData.id}
              onTransactionAdded={handleDataRefresh}
            />
          )}
        </div>

        {/* Lista de transaciones*/}
        <div style={{ ...styles.card, gridColumn: "span 2" }}>
          <h3 style={styles.cardTitle}>Recent Transactions</h3>
          <TransactionList transactions={transactions} />
        </div>

        {/* Meta de ahorro*/}
        <div style={{ ...styles.card, gridColumn: "span 2" }}>
          <h3 style={styles.cardTitle}>Your Financial Goals</h3>
          <button
            onClick={() => setShowGoalForm(!showGoalForm)}
            style={styles.toggleFormButton}
          >
            {showGoalForm ? "Hide Form" : "Show Form"}
          </button>
          {showGoalForm && (
            <AddGoalForm userId={userData.id} onGoalAdded={handleDataRefresh} />
          )}
          <GoalsList
            goals={goals}
            currentOverallBalance={currentBalance}
            onGoalUpdated={handleDataRefresh}
            onGoalDeleted={handleDataRefresh}
          />
        </div>

        {/*Acciones de borrar los datos o salir de la session */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Quick Actions</h3>
          <button
            style={styles.actionButton}
            onClick={() =>
              openConfirmModal(
                () =>
                  handleClearData(
                    `http://localhost:5000/api/goals/user/${userData.id}`,
                    "All goals cleared!",
                    "Error clearing goals."
                  ),
                "Clear All Goals",
                "Are you sure you want to clear ALL your financial goals? This action cannot be undone."
              )
            }
          >
            Clear All Goals
          </button>
          <button
            style={styles.actionButton}
            onClick={() =>
              openConfirmModal(
                () =>
                  handleClearData(
                    `http://localhost:5000/api/transactions/user/${userData.id}`,
                    "All transactions cleared!",
                    "Error clearing transactions."
                  ),
                "Clear All Transactions",
                "Are you sure you want to clear ALL your transactions? This will also reset your balance. This action cannot be undone."
              )
            }
          >
            Clear All Transactions
          </button>
          <button
            style={styles.actionButton}
            onClick={() =>
              openConfirmModal(
                () =>
                  handleClearData(
                    `http://localhost:5000/api/transactions/user/${userData.id}/expenses`,
                    "All spendings cleared!",
                    "Error clearing spendings."
                  ),
                "Clear All Spendings",
                "Are you sure you want to clear ALL your expense transactions? Your balance will be adjusted accordingly. This action cannot be undone."
              )
            }
          >
            Clear All Spendings
          </button>
          <button
            style={styles.actionButton}
            onClick={() =>
              openConfirmModal(
                () =>
                  handleClearData(
                    `http://localhost:5000/api/transactions/user/${userData.id}/balance/reset`,
                    "Overall balance reset to 0.00!",
                    "Error resetting overall balance.",
                    "PUT"
                  ),
                "Reset Overall Balance",
                "Are you sure you want to reset your overall balance to 0.00? This will NOT delete transactions."
              )
            }
          >
            Reset Overall Balance
          </button>
          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <ConfirmationModal
        isOpen={showConfirmModal}
        title={confirmTitle}
        message={confirmMessage}
        onConfirm={confirmAction}
        onCancel={() => setShowConfirmModal(false)}
      />
    </Layout>
  );
};
//Estilos internos para el componente Dashboard
const styles = {
  primaryBg: "#1c2130",
  secondaryBg: "#1a1e2a",
  accentColor: "#4a76fd",
  textLight: { color: "#ffffff" },
  borderColor: { border: "2px solid #333" },
  successColor: { color: "#4CAF50" },
  errorColor: { color: "#f44336" },
  fontFamily: "inherit",

  dashboard: {
    width: "100%",
    maxWidth: "1200px",
    padding: "30px",
    boxSizing: "border-box",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
    gap: "30px",
    margin: "0 auto",
  },
  title: {
    gridColumn: "1 / -1",
    marginBottom: "20px",
    color: "#4a76fd",
    fontSize: "3.2em",
    textAlign: "center",
    textShadow: "2px 2px 5px rgba(0,0,0,0.4)",
  },
  welcome: {
    gridColumn: "1 / -1",
    marginBottom: "40px",
    color: "#8994a9",
    fontSize: "1.5em",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#1a1e2a",
    borderRadius: "15px",
    padding: "30px",
    boxShadow: "0 8px 16px rgba(0, 0, 0, 0.4)",
    border: "2px solid #333",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
  cardTitle: {
    color: "#e0e0e0",
    marginBottom: "20px",
    fontSize: "1.8em",
    borderBottom: "2px solid #4a76fd",
    paddingBottom: "12px",
    width: "100%",
  },
  balanceAmount: {
    fontSize: "3.5em",
    fontWeight: "bold",
    marginBottom: "25px",
    textShadow: "1px 1px 3px rgba(0,0,0,0.3)",
  },
  chartContainer: {
    width: "100%",
    maxWidth: "500px",
    margin: "25px auto 0 auto",
    padding: "20px",
    backgroundColor: "#1c2130",
    borderRadius: "12px",
    boxShadow: "inset 0 0 12px rgba(0,0,0,0.6)",
    border: "2px solid #333",
  },
  toggleFormButton: {
    backgroundColor: "#6A5ACD",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    cursor: "pointer",
    fontSize: "1.1em",
    marginBottom: "25px",
    transition: "background-color 0.2s ease-in-out",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  },
  actionButton: {
    backgroundColor: "#FF5722",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    cursor: "pointer",
    fontSize: "1em",
    marginBottom: "10px",
    transition: "background-color 0.2s ease-in-out",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
    width: "100%",
  },
  logoutButton: {
    backgroundColor: "#4a76fd",
    color: "white",
    border: "2px solid #4a76fd",
    borderRadius: "8px",
    padding: "14px 25px",
    cursor: "pointer",
    marginTop: "20px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
    fontSize: "1.2em",
    transition: "background-color 0.2s ease-in-out, transform 0.1s ease-out",
  },
  message: {
    marginTop: "15px",
    textAlign: "center",
    fontSize: "1.1em",
    fontWeight: "bold",
    padding: "10px",
    borderRadius: "5px",
  },
  textMuted: {
    color: "#8994a9",
    textAlign: "center",
    fontStyle: "italic",
    width: "100%",
    padding: "10px 0",
  },
  loadingText: {
    color: "#e0e0e0",
    textAlign: "center",
    fontSize: "1.8em",
    marginTop: "100px",
  },
};

export default Dashboard;
