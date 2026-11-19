import React, { useState, useEffect } from "react";

//Funcion que renderiza un formulario para agregar metas de ahorro
function AddGoalForm({ userId, onGoalAdded }) {
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");
  const [monthlyContribution, setMonthlyContribution] = useState("");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");

  //Recibe los datos del usuario y maneja la meta agregada
  useEffect(() => {
    if (userId) {
      fetch(`http://localhost:5000/api/transactions/user/${userId}/balance`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setCurrentAmount(parseFloat(data.balance).toFixed(2));
          } else {
            console.error(
              "Failed to fetch user balance for goal:",
              data.message
            );
            setCurrentAmount("0.00");
          }
        })
        .catch((err) => {
          console.error("Network error fetching user balance for goal:", err);
          setCurrentAmount("0.00");
        });
    }
  }, [userId]);
  // Maneja el envio del formulario y valida los campos requeridos
  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    if (!name || !targetAmount) {
      setMessage("Please fill in goal name and target amount.");
      return;
    }
    // Verifica una nueva meta de ahorro y la envia al servidor
    const newGoal = {
      userId: userId,
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
      monthlyContribution: monthlyContribution
        ? parseFloat(monthlyContribution)
        : null,
      deadline: deadline || null,
    };
    // Envio de la meta de ahorro al servidor
    fetch("http://localhost:5000/api/goals/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newGoal),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMessage("Goal added successfully!");
          setName("");
          setTargetAmount("");

          setCurrentAmount("");
          setMonthlyContribution("");
          setDeadline("");
          onGoalAdded();
        } else {
          setMessage(`Error: ${data.message}`);
        }
      })
      .catch((err) => {
        setMessage("Network error adding goal.");
        console.error("Network error adding goal:", err);
      });
  };
  // Renderiza el formulario de metas de ahorro con los campos necesarios
  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={styles.heading}>Set a New Financial Goal</h3>

      {message && (
        <div
          style={
            message.includes("Error")
              ? { ...styles.message, ...styles.errorMessage }
              : { ...styles.message, ...styles.successMessage }
          }
        >
          {message}
        </div>
      )}

      <div>
        <label htmlFor="goalName" style={styles.label}>
          Goal Name:
        </label>
        <input
          type="text"
          id="goalName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={styles.input}
          placeholder="e.g., Save for Down Payment"
          required
        />
      </div>

      <div>
        <label htmlFor="targetAmount" style={styles.label}>
          Target Amount:
        </label>
        <input
          type="number"
          id="targetAmount"
          value={targetAmount}
          onChange={(e) => setTargetAmount(e.target.value)}
          style={styles.input}
          step="0.01"
          required
        />
      </div>

      <div>
        <label htmlFor="currentAmount" style={styles.label}>
          Current Amount (Defaults to Your Balance):
        </label>
        <input
          type="number"
          id="currentAmount"
          value={currentAmount}
          onChange={(e) => setCurrentAmount(e.target.value)}
          style={styles.input}
          step="0.01"
          placeholder="Auto-filled with current balance"
        />
      </div>

      <div>
        <label htmlFor="monthlyContribution" style={styles.label}>
          Monthly Contribution (Optional):
        </label>
        <input
          type="number"
          id="monthlyContribution"
          value={monthlyContribution}
          onChange={(e) => setMonthlyContribution(e.target.value)}
          style={styles.input}
          step="0.01"
        />
      </div>

      <div>
        <label htmlFor="deadline" style={styles.label}>
          Deadline (Optional):
        </label>
        <input
          type="date"
          id="deadline"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          style={styles.input}
        />
      </div>

      <button type="submit" style={styles.button}>
        Add Goal
      </button>
    </form>
  );
}
// Estilos internos de componente para el formulario de ahorro
const styles = {
  form: {
    padding: "20px",
    border: "1px solid #333",
    borderRadius: "8px",
    backgroundColor: "#1c2130",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
    marginTop: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  heading: {
    fontSize: "1.5em",
    marginBottom: "15px",
    color: "#e0e0e0",
    textAlign: "center",
  },
  message: {
    padding: "10px",
    borderRadius: "5px",
    marginBottom: "15px",
    textAlign: "center",
    fontWeight: "bold",
  },
  successMessage: {
    backgroundColor: "#d4edda",
    color: "#155724",
  },
  errorMessage: {
    backgroundColor: "#f8d7da",
    color: "#721c24",
  },
  label: {
    display: "block",
    color: "#e0e0e0",
    fontSize: "0.9em",
    marginBottom: "5px",
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "5px",
    border: "1px solid #555",
    backgroundColor: "#1a1e2a",
    color: "#e0e0e0",
    fontSize: "1em",
  },
  button: {
    padding: "10px 15px",
    borderRadius: "5px",
    border: "none",
    backgroundColor: "#4a76fd",
    color: "white",
    fontSize: "1em",
    cursor: "pointer",
    transition: "background-color 0.2s ease",
  },
  buttonHover: {
    backgroundColor: "#3a63e0",
  },
};

export default AddGoalForm;
