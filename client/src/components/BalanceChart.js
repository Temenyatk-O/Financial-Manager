import React from "react";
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
import { Pie, Bar } from "react-chartjs-2";
//Registra los componentes necesarios de Chart.js de graficos
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  ChartTitle
);
//Funcion que renderiza un grafico de balance segun el tipo y los datos proporcionados
function BalanceChart({ data, chartType, title }) {
  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: "#e0e0e0",
        },
      },
      title: {
        display: true,
        text: title,
        color: "#e0e0e0",
        font: {
          size: 16,
        },
      },
    },
  };
  // Verifica si hay datos disponibles para renderizar el gráfico
  if (!data || data.length === 0) {
    return (
      <p style={{ color: "#8994a9", textAlign: "center", marginTop: "20px" }}>
        No chart data available.
      </p>
    );
  }
  // Determina el tipo de gráfico a renderizar según tipo
  if (chartType === "balance") {
    const balanceData = {
      labels: ["Current Balance"],
      datasets: [
        {
          data: [data[0]],
          backgroundColor: ["#4CAF50"],
          borderColor: ["#388E3C"],
          borderWidth: 1,
        },
      ],
    };
    const balanceOptions = {
      ...commonOptions,
      plugins: {
        ...commonOptions.plugins,
        legend: { display: false },
      },
      scales: {
        x: {
          ticks: { color: "#e0e0e0" },
          grid: { color: "#333" },
        },
        y: {
          ticks: { color: "#e0e0e0" },
          grid: { color: "#333" },
          beginAtZero: true,
        },
      },
    };
    // Renderiza un gráfico de barras para el balance actual
    return (
      <div style={{ height: "250px", width: "100%" }}>
        <Bar data={balanceData} options={balanceOptions} />
      </div>
    );
  } else if (chartType === "pie") {
    const labels = data.map((item) => item.category_name);
    const amounts = data.map((item) => item.total_amount);

    const pieChartData = {
      labels: labels,
      datasets: [
        {
          data: amounts,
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

    const pieOptions = {
      ...commonOptions,
      plugins: {
        ...commonOptions.plugins,
        legend: {
          position: "right",
          labels: {
            color: "#e0e0e0",
          },
        },
      },
    };
    return (
      <div style={{ height: "300px", width: "100%" }}>
        <Pie data={pieChartData} options={pieOptions} />
      </div>
    );
  }
  return (
    <p style={{ color: "#8994a9", textAlign: "center", marginTop: "20px" }}>
      Invalid chart type or data.
    </p>
  );
}

export default BalanceChart;
