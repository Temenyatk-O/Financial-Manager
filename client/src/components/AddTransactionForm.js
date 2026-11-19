import React, { useState, useEffect } from "react";

//Funcion que renderiza un formulario para agregar transacciones
function AddTransactionForm({ userId, onTransactionAdded }) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [categoryType, setCategoryType] = useState("expense");
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [message, setMessage] = useState("");
  //Recibe los datos del usuario y una funcion para manejar la transaccion agregada
  useEffect(() => {
    fetch(`http://localhost:5000/api/categories?type=${categoryType}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCategories(data.categories);
          if (data.categories.length > 0) {
            setSelectedCategory(data.categories[0].id);
          } else {
            setSelectedCategory("");
          }
        } else {
          console.error("Failed to fetch categories:", data.message);
        }
      })
      .catch((err) => console.error("Network error fetching categories:", err));
  }, [categoryType]);
  // Maneja el envio del formulario y valida los campos requeridos
  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");

    if (!amount || !selectedCategory || !date) {
      setMessage(
        "Please fill in all required fields (Amount, Category, Date)."
      );
      return;
    }
    //Verifica una nueva transaccion y la envia al servidor
    const newTransaction = {
      userId: userId,
      categoryId: parseInt(selectedCategory),
      amount: parseFloat(amount),
      description: description,
      date: date,
    };
    //Envio de la transaccion al servidor
    fetch("http://localhost:5000/api/transactions/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newTransaction),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMessage("Transaction added successfully!");
          setAmount("");
          setDescription("");
          setDate(new Date().toISOString().split("T")[0]);
          onTransactionAdded();
        } else {
          setMessage(`Error: ${data.message}`);
        }
      })
      .catch((err) => {
        setMessage("Network error adding transaction.");
        console.error("Network error adding transaction:", err);
      });
  };
  // Renderiza el formulario de transacciones con los campos necesarios
  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={styles.heading}>Add New Transaction</h3>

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

      <div style={styles.radioGroup}>
        <input
          type="radio"
          id="expense"
          name="transactionType"
          value="expense"
          checked={categoryType === "expense"}
          onChange={() => setCategoryType("expense")}
          style={{ marginRight: "8px" }}
        />
        <label htmlFor="expense" style={styles.radioLabel}>
          Expense
        </label>
        <input
          type="radio"
          id="income"
          name="transactionType"
          value="income"
          checked={categoryType === "income"}
          onChange={() => setCategoryType("income")}
          style={{ marginRight: "8px" }}
        />
        <label htmlFor="income" style={styles.radioLabel}>
          Income
        </label>
      </div>

      <div>
        <label htmlFor="amount" style={styles.label}>
          Amount:
        </label>
        <input
          type="number"
          id="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={styles.input}
          placeholder="e.g., 50.00"
          step="0.01"
          required
        />
      </div>

      <div>
        <label htmlFor="category" style={styles.label}>
          Category:
        </label>
        <select
          id="category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={styles.input}
          required
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="date" style={styles.label}>
          Date:
        </label>
        <input
          type="date"
          id="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={styles.input}
          required
        />
      </div>

      <div>
        <label htmlFor="description" style={styles.label}>
          Description (Optional):
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={styles.input}
          rows="2"
          placeholder="e.g., Dinner with friends"
        ></textarea>
      </div>

      <button type="submit" style={styles.button}>
        Add Transaction
      </button>
    </form>
  );
}
//Estilos internos del componente de formulario de transacciones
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
  radioGroup: {
    display: "flex",
    alignItems: "center",
    marginBottom: "10px",
  },
  radioLabel: {
    marginRight: "15px",
    color: "#e0e0e0",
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

export default AddTransactionForm;
