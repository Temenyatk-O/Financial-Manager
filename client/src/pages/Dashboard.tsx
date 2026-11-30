import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, ApiClientError } from '../api/client';
import type { Goal, PaginatedTransactions, SpendingItem, Transaction } from '../api/types';
import AddGoalForm from '../components/AddGoalForm';
import AddTransactionForm from '../components/AddTransactionForm';
import BalanceChart from '../components/BalanceChart';
import ConfirmationModal from '../components/ConfirmationModal';
import GoalsList from '../components/GoalsList';
import Layout from '../components/Layout';
import TransactionList from '../components/TransactionList';
import { useAuth } from '../context/AuthContext';
import styles from './Dashboard.module.css';

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  run: () => Promise<void>;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [currentBalance, setCurrentBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [spendingData, setSpendingData] = useState<SpendingItem[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);

  const handleDataRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const fetchAllUserData = useCallback(async () => {
    if (!user) return;
    setErrorMessage('');

    try {
      const [balanceRes, txRes, spendingRes, goalsRes] = await Promise.all([
        apiClient.get<{ balance: number }>('/transactions/balance'),
        apiClient.get<PaginatedTransactions>('/transactions?page=1&pageSize=20'),
        apiClient.get<{ items: SpendingItem[] }>('/transactions/spending'),
        apiClient.get<{ items: Goal[] }>('/goals'),
      ]);

      setCurrentBalance(Number(balanceRes.balance) || 0);
      setTransactions(txRes.items || []);
      setSpendingData(spendingRes.items || []);
      setGoals(goalsRes.items || []);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, [user, refreshTrigger]);

  useEffect(() => {
    fetchAllUserData();
  }, [fetchAllUserData]);

  const runClearAction = async (
    requestFn: () => Promise<unknown>,
    successMsg: string,
    fallbackErrMsg: string
  ) => {
    setStatusMessage('');
    setErrorMessage('');
    try {
      await requestFn();
      setStatusMessage(successMsg);
      handleDataRefresh();
    } catch (err) {
      setErrorMessage(err instanceof ApiClientError ? err.message : fallbackErrMsg);
    } finally {
      setPendingConfirm(null);
    }
  };

  if (loading || !user) {
    return (
      <Layout>
        <p className={styles.loadingText} role="status" aria-live="polite">
          Loading your financial overview...
        </p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.dashboard}>
        <div className={styles.headerBlock}>
          <h1 className={styles.title}>Welcome, {user.name || user.email}</h1>
          <p className={styles.subtitle}>Your Financial Overview</p>
        </div>

        {errorMessage && (
          <div role="alert" className={styles.statusError}>
            {errorMessage}
          </div>
        )}
        {statusMessage && (
          <div role="status" aria-live="polite" className={styles.statusSuccess}>
            {statusMessage}
          </div>
        )}

        <div className={styles.grid}>
          <section className={styles.card} aria-labelledby="balance-heading">
            <h2 id="balance-heading" className={styles.cardTitle}>
              Overall Balance
            </h2>
            <p className={currentBalance < 0 ? styles.balanceNegative : styles.balancePositive}>
              ${currentBalance.toFixed(2)}
            </p>
            <BalanceChart chartType="balance" title="Your Current Balance" balance={currentBalance} />
          </section>

          <section className={styles.card} aria-labelledby="spending-heading">
            <h2 id="spending-heading" className={styles.cardTitle}>
              Spending by Category
            </h2>
            <BalanceChart
              chartType="pie"
              title="Spending Breakdown"
              spendingData={spendingData}
            />
          </section>

          <section className={styles.card} aria-labelledby="add-tx-heading">
            <h2 id="add-tx-heading" className={styles.cardTitle}>
              Add New Transaction
            </h2>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-expanded={showTransactionForm}
              onClick={() => setShowTransactionForm((prev) => !prev)}
            >
              {showTransactionForm ? 'Hide Form' : 'Show Form'}
            </button>
            {showTransactionForm && <AddTransactionForm onTransactionAdded={handleDataRefresh} />}
          </section>

          <section className={styles.card} aria-labelledby="quick-actions-heading">
            <h2 id="quick-actions-heading" className={styles.cardTitle}>
              Quick Actions
            </h2>
            <div className={styles.actionsList}>
              <button
                type="button"
                className={styles.dangerActionBtn}
                onClick={() =>
                  setPendingConfirm({
                    title: 'Clear All Goals',
                    message:
                      'Are you sure you want to clear ALL your financial goals? This action cannot be undone.',
                    confirmLabel: 'Clear Goals',
                    run: () =>
                      runClearAction(
                        () => apiClient.delete('/goals'),
                        'All goals cleared.',
                        'Error clearing goals.'
                      ),
                  })
                }
              >
                Clear All Goals
              </button>

              <button
                type="button"
                className={styles.dangerActionBtn}
                onClick={() =>
                  setPendingConfirm({
                    title: 'Clear All Transactions',
                    message:
                      'Are you sure you want to clear ALL your transactions? This will also reset your balance.',
                    confirmLabel: 'Clear Transactions',
                    run: () =>
                      runClearAction(
                        () => apiClient.delete('/transactions'),
                        'All transactions cleared.',
                        'Error clearing transactions.'
                      ),
                  })
                }
              >
                Clear All Transactions
              </button>

              <button
                type="button"
                className={styles.dangerActionBtn}
                onClick={() =>
                  setPendingConfirm({
                    title: 'Clear All Spendings',
                    message:
                      'Are you sure you want to clear ALL your expense transactions? Your balance will be adjusted.',
                    confirmLabel: 'Clear Spendings',
                    run: () =>
                      runClearAction(
                        () => apiClient.delete('/transactions/expenses'),
                        'All expense transactions cleared.',
                        'Error clearing spendings.'
                      ),
                  })
                }
              >
                Clear All Spendings
              </button>

              <button
                type="button"
                className={styles.dangerActionBtn}
                onClick={() =>
                  setPendingConfirm({
                    title: 'Reset Overall Balance',
                    message:
                      'Are you sure you want to reset your overall balance to $0.00? This will not delete transactions.',
                    confirmLabel: 'Reset Balance',
                    run: () =>
                      runClearAction(
                        () => apiClient.put('/transactions/balance/reset'),
                        'Overall balance reset to $0.00.',
                        'Error resetting overall balance.'
                      ),
                  })
                }
              >
                Reset Overall Balance
              </button>

              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Logout
              </button>
            </div>
          </section>

          <section
            className={`${styles.card} ${styles.fullWidthCard}`}
            aria-labelledby="recent-tx-heading"
          >
            <h2 id="recent-tx-heading" className={styles.cardTitle}>
              Recent Transactions
            </h2>
            <TransactionList
              transactions={transactions}
              onTransactionChanged={handleDataRefresh}
            />
          </section>

          <section
            className={`${styles.card} ${styles.fullWidthCard}`}
            aria-labelledby="goals-heading"
          >
            <h2 id="goals-heading" className={styles.cardTitle}>
              Your Financial Goals
            </h2>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-expanded={showGoalForm}
              onClick={() => setShowGoalForm((prev) => !prev)}
            >
              {showGoalForm ? 'Hide Form' : 'Show Form'}
            </button>
            {showGoalForm && <AddGoalForm onGoalAdded={handleDataRefresh} />}
            <GoalsList
              goals={goals}
              onGoalUpdated={handleDataRefresh}
              onGoalDeleted={handleDataRefresh}
            />
          </section>
        </div>
      </div>

      <ConfirmationModal
        isOpen={pendingConfirm !== null}
        title={pendingConfirm?.title ?? ''}
        message={pendingConfirm?.message ?? ''}
        confirmLabel={pendingConfirm?.confirmLabel}
        onConfirm={() => {
          void pendingConfirm?.run();
        }}
        onCancel={() => setPendingConfirm(null)}
      />
    </Layout>
  );
}
