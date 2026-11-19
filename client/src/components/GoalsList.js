import React from "react";
//Funcion que renderiza una lista de metas de ahorro
function GoalsList({ goals, currentOverallBalance }) {
  if (!goals || goals.length === 0) {
    return (
      <p style={styles.noGoals}>No financial goals set yet. Start saving!</p>
    );
  }
  //Renderiza una lista de metas de ahorro con su progreso y detalles
  return (
    <div style={styles.goalsContainer}>
      {goals.map((goal) => {
        // Calcula el progreso actual de la meta de ahorro
        const currentProgressAmount = Math.max(0, currentOverallBalance); 
      
        const progressPercentage = Math.min(
          100,
          (currentProgressAmount / goal.target_amount) * 100
        );

        const deadlineDate = goal.deadline
          ? new Date(goal.deadline).toLocaleDateString()
          : "N/A";

        return (
          // Renderiza cada meta de ahorro con sus detalles y progreso
          <div key={goal.id} style={styles.goalCard}>
            <h4 style={styles.goalName}>{goal.name}</h4>
            <p style={styles.goalDetail}>
              Target:{" "}
              <span style={styles.detailValue}>
                ${parseFloat(goal.target_amount).toFixed(2)}
              </span>
            </p>
            <p style={styles.goalDetail}>
              Current Progress:{" "}
              <span style={styles.detailValue}>
                ${currentProgressAmount.toFixed(2)}
              </span>
            </p>
            <p style={styles.goalDetail}>
              Monthly Contribution:{" "}
              <span style={styles.detailValue}>
                {goal.monthly_contribution
                  ? `$${parseFloat(goal.monthly_contribution).toFixed(2)}`
                  : "N/A"}
              </span>
            </p>
            <p style={styles.goalDetail}>
              Deadline: <span style={styles.detailValue}>{deadlineDate}</span>
            </p>

            <div style={styles.progressContainer}>
              <div
                style={{
                  ...styles.progressBar,
                  width: `${progressPercentage}%`,
                }}
              >
                {progressPercentage.toFixed(1)}%
              </div>
            </div>
            {/* Muestra el estado de la meta de ahorro dependiendo del progreso alcanzado */}
            <p style={styles.goalStatus}>
              {progressPercentage >= 100
                ? "Goal Achieved!"
                : `Keep going! ${
                    goal.target_amount - currentProgressAmount > 0
                      ? `$${(
                          goal.target_amount - currentProgressAmount
                        ).toFixed(2)} left`
                      : ""
                  }`}
            </p>
          </div>
        );
      })}
    </div>
  );
}
//Estilos internos del componente de lista de metas de ahorro
const styles = {
  goalsContainer: {
    width: "100%",
    marginTop: "20px",
  },
  noGoals: {
    textAlign: "center",
    padding: "20px",
    color: "#8994a9",
    fontStyle: "italic",
  },
  goalCard: {
    backgroundColor: "#1a1e2a",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
    border: "1px solid #333",
    marginBottom: "15px",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    textAlign: "left",
  },
  goalName: {
    fontSize: "1.6em",
    color: "#e0e0e0",
    marginBottom: "10px",
    fontWeight: "bold",
    width: "100%",
    borderBottom: "1px dashed #4a76fd",
    paddingBottom: "8px",
  },
  goalDetail: {
    fontSize: "1em",
    color: "#8994a9",
    marginBottom: "8px",
    width: "100%",
  },
  detailValue: {
    color: "#e0e0e0",
    fontWeight: "normal",
  },
  progressContainer: {
    width: "100%",
    backgroundColor: "#333",
    borderRadius: "5px",
    height: "20px",
    overflow: "hidden",
    marginTop: "15px",
    marginBottom: "10px",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#4CAF50",
    width: "0%",
    borderRadius: "5px",
    transition: "width 0.5s ease-in-out",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "0.85em",
    fontWeight: "bold",
    textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
  },
  goalStatus: {
    fontSize: "1.1em",
    fontWeight: "bold",
    marginTop: "10px",
    width: "100%",
    textAlign: "center",
    color: "#e0e0e0",
  },
};

export default GoalsList;
