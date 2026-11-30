import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title as ChartTitle,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import type { MonthlyAnalyticsPoint, SpendingItem } from '../api/types';
import { formatCurrency } from '../utils/currency';
import styles from './BalanceChart.module.css';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, ChartTitle);

const PIE_COLORS = [
  '#4f7cff',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#a855f7',
  '#06b6d4',
  '#ec4899',
  '#84cc16',
  '#f97316',
  '#6366f1',
];

interface BalanceChartProps {
  chartType: 'balance' | 'pie' | 'cashflow';
  title: string;
  balance?: number;
  spendingData?: SpendingItem[];
  monthlyData?: MonthlyAnalyticsPoint[];
  currency?: string;
  lang?: string;
}

export default function BalanceChart({
  chartType,
  title,
  balance = 0,
  spendingData = [],
  monthlyData = [],
  currency = 'USD',
  lang = 'EN',
}: BalanceChartProps) {
  if (chartType === 'balance') {
    const isNegative = balance < 0;
    const data = {
      labels: ['Current Balance'],
      datasets: [
        {
          label: 'Balance',
          data: [balance],
          backgroundColor: [isNegative ? '#ef4444' : '#22c55e'],
          borderColor: [isNegative ? '#dc2626' : '#16a34a'],
          borderWidth: 1,
        },
      ],
    };

    const options: ChartOptions<'bar'> = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: { display: true, text: title, color: '#94a3b8' },
      },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.18)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.18)' } },
      },
    };

    return (
      <div
        className={styles.wrapper}
        role="img"
        aria-label={`${title}: ${formatCurrency(balance, currency, lang)}`}
      >
        <Bar data={data} options={options} />
      </div>
    );
  }

  if (chartType === 'cashflow') {
    if (!monthlyData || monthlyData.length === 0) {
      return <p className={styles.empty}>No cashflow data available yet.</p>;
    }

    const data = {
      labels: monthlyData.map((m) => m.month),
      datasets: [
        {
          label: 'Income',
          data: monthlyData.map((m) => m.income),
          backgroundColor: '#22c55e',
        },
        {
          label: 'Expense',
          data: monthlyData.map((m) => m.expense),
          backgroundColor: '#ef4444',
        },
      ],
    };

    const options: ChartOptions<'bar'> = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8' } },
        title: { display: true, text: title, color: '#94a3b8' },
      },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.18)' } },
        y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.18)' } },
      },
    };

    return (
      <div>
        <div className={styles.wrapper} role="img" aria-label={title}>
          <Bar data={data} options={options} />
        </div>
        <ul className="sr-only" aria-label={`${title} monthly summary`}>
          {monthlyData.map((m) => (
            <li key={m.month}>
              {m.month}: Income {formatCurrency(m.income, currency, lang)}, Expense{' '}
              {formatCurrency(m.expense, currency, lang)}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (!spendingData || spendingData.length === 0) {
    return <p className={styles.empty}>No spending data to display yet.</p>;
  }

  const pieData = {
    labels: spendingData.map((item) => item.categoryName),
    datasets: [
      {
        data: spendingData.map((item) => item.total),
        backgroundColor: spendingData.map((_, i) => PIE_COLORS[i % PIE_COLORS.length]),
        borderWidth: 1,
      },
    ],
  };

  const pieOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94a3b8', boxWidth: 12 },
      },
      title: { display: true, text: title, color: '#94a3b8' },
    },
  };

  const summaryText = spendingData
    .map((item) => `${item.categoryName}: ${formatCurrency(item.total, currency, lang)}`)
    .join(', ');

  return (
    <div>
      <div className={styles.pieWrapper} role="img" aria-label={`${title}: ${summaryText}`}>
        <Pie data={pieData} options={pieOptions} />
      </div>
      <ul className="sr-only" aria-label={`${title} breakdown`}>
        {spendingData.map((item) => (
          <li key={item.categoryId}>
            {item.categoryName}: {formatCurrency(item.total, currency, lang)}
          </li>
        ))}
      </ul>
    </div>
  );
}
