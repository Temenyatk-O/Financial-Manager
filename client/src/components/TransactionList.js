import React from "react";

//Funcion que renderiza una lista de transacciones
function TransactionList({ transactions }) {
  if (!transactions || transactions.length === 0) {
    return <p style={styles.noTransactions}>No transactions recorded yet.</p>;
  }

  return (
    <div style={{ overflowX: "auto", width: "100%" }}>
      {" "}
      <table style={styles.table}>
        <thead style={styles.thead}>
          <tr>
            {/*Estilos de las celdas de encabezado de la tabla */}
            <th style={{ ...styles.th, width: "15%" }}>Date</th>
            <th style={{ ...styles.th, width: "15%" }}>Category</th>
            <th style={{ ...styles.th, width: "30%" }}>Description</th>
            <th style={{ ...styles.th, width: "15%" }}>Type</th>
            <th style={{ ...styles.th, width: "15%" }}>Amount</th>
          </tr>
        </thead>
        <tbody style={styles.tbody}>
          {/*Itera sobre las transacciones y renderiza cada una en una fila de la tabla */}
          {transactions.map((transaction) => (
            <tr key={transaction.id} style={styles.tr}>
              <td style={styles.td}>
                {new Date(transaction.date).toLocaleDateString()}
              </td>
              <td style={styles.td}>{transaction.category_name}</td>
              <td style={{ ...styles.td, ...styles.descriptionTd }}>
                {transaction.description || "-"}
              </td>
              <td style={styles.td}>
                <span
                  style={
                    transaction.category_type === "income"
                      ? styles.incomeBadge
                      : styles.expenseBadge
                  }
                >
                  {transaction.category_type}
                </span>
              </td>
              <td
                style={{
                  ...styles.td,
                  ...(transaction.category_type === "income"
                    ? styles.incomeAmount
                    : styles.expenseAmount),
                }}
              >
                ${parseFloat(transaction.amount).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
//Estilos internos de componente para la tabla de transacciones
const styles = {
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
    backgroundColor: "#1c2130",
    borderRadius: "8px",
    overflow: "hidden",
    tableLayout: "fixed",
  },
  thead: {
    backgroundColor: "#1a1e2a",
    color: "#e0e0e0",
  },
  th: {
    padding: "12px 15px",
    textAlign: "left",
    borderBottom: "1px solid #333",
    fontSize: "0.9em",
    textTransform: "uppercase",
  },
  tbody: {
    color: "#e0e0e0",
  },
  tr: {
    borderBottom: "1px solid #333",
  },
  td: {
    padding: "12px 15px",
    fontSize: "0.9em",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  descriptionTd: {
    whiteSpace: "normal",
    wordWrap: "break-word",
  },
  noTransactions: {
    textAlign: "center",
    padding: "20px",
    color: "#8994a9",
    fontStyle: "italic",
  },
  incomeBadge: {
    backgroundColor: "#d4edda",
    color: "#155724",
    padding: "4px 8px",
    borderRadius: "12px",
    fontSize: "0.8em",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },
  expenseBadge: {
    backgroundColor: "#f8d7da",
    color: "#721c24",
    padding: "4px 8px",
    borderRadius: "12px",
    fontSize: "0.8em",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },
  incomeAmount: {
    color: "#4CAF50",
    fontWeight: "bold",
  },
  expenseAmount: {
    color: "#f44336",
    fontWeight: "bold",
  },
};

export default TransactionList;
