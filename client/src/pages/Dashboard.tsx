import { useCallback, useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, apiClient, ApiClientError, getStoredToken } from '../api/client';
import type {
  BudgetItem,
  Category,
  Goal,
  MonthlyAnalyticsResponse,
  PaginatedTransactions,
  RecurringRule,
  SpendingItem,
  Transaction,
} from '../api/types';
import AddGoalForm from '../components/AddGoalForm';
import AddTransactionForm from '../components/AddTransactionForm';
import BalanceChart from '../components/BalanceChart';
import BudgetsSection from '../components/BudgetsSection';
import CategoryManagerModal from '../components/CategoryManagerModal';
import ConfirmationModal from '../components/ConfirmationModal';
import CsvImportModal from '../components/CsvImportModal';
import GoalsList from '../components/GoalsList';
import Layout from '../components/Layout';
import RecurringSection from '../components/RecurringSection';
import TransactionList from '../components/TransactionList';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { formatCurrency } from '../utils/currency';
import styles from './Dashboard.module.css';

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  run: () => Promise<void>;
}

type DatePreset = 'all' | 'month' | '30d' | 'ytd';

function getPresetDates(preset: DatePreset): { startDate?: string; endDate?: string } {
  if (preset === 'all') return {};
  const now = new Date();
  const endDate = now.toISOString().slice(0, 10);
  if (preset === 'month') {
    const startDate = `${endDate.slice(0, 7)}-01`;
    return { startDate, endDate };
  }
  if (preset === '30d') {
    const dt = new Date(now.getTime() - 29 * 86400000);
    return { startDate: dt.toISOString().slice(0, 10), endDate };
  }
  return { startDate: `${endDate.slice(0, 4)}-01-01`, endDate };
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { lang, t } = useI18n();
  const navigate = useNavigate();

  const currency = user?.currency || 'USD';
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [currentBalance, setCurrentBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalTxCount, setTotalTxCount] = useState(0);
  const [spendingData, setSpendingData] = useState<SpendingItem[]>([]);
  const [analytics, setAnalytics] = useState<MonthlyAnalyticsResponse | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [recurringRules, setRecurringRules] = useState<RecurringRule[]>([]);

  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Filter & pagination state (Pack 5.2)
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [sort, setSort] = useState('date_desc');
  const [datePreset, setDatePreset] = useState<DatePreset>('all');

  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);

  const searchId = useId();
  const typeSelectId = useId();
  const catSelectId = useId();
  const sortSelectId = useId();

  const handleDataRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const fetchAllUserData = useCallback(async () => {
    if (!user) return;
    setErrorMessage('');

    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      sort,
    });
    if (search.trim()) params.set('search', search.trim());
    if (filterType) params.set('type', filterType);
    if (filterCategoryId) params.set('categoryId', filterCategoryId);
    const { startDate, endDate } = getPresetDates(datePreset);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);

    try {
      const [
        balanceRes,
        txRes,
        spendingRes,
        goalsRes,
        analyticsRes,
        catsRes,
        budgetsRes,
        recurringRes,
      ] = await Promise.all([
        apiClient.get<{ balance: number }>('/transactions/balance'),
        apiClient.get<PaginatedTransactions>(`/transactions?${params.toString()}`),
        apiClient.get<{ items: SpendingItem[] }>('/transactions/spending'),
        apiClient.get<{ items: Goal[] }>('/goals'),
        apiClient.get<MonthlyAnalyticsResponse>('/analytics/monthly?months=6'),
        apiClient.get<{ items: Category[] }>('/categories'),
        apiClient.get<{ month: string; items: BudgetItem[] }>(`/budgets?month=${currentMonth}`),
        apiClient.get<{ items: RecurringRule[] }>('/recurring'),
      ]);

      setCurrentBalance(Number(balanceRes.balance) || 0);
      setTransactions(txRes.items || []);
      setTotalTxCount(txRes.totalCount || 0);
      setSpendingData(spendingRes.items || []);
      setGoals(goalsRes.items || []);
      setAnalytics(analyticsRes);
      setCategories(catsRes.items || []);
      setBudgets(budgetsRes.items || []);
      setRecurringRules(recurringRes.items || []);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, [user, refreshTrigger, page, search, filterType, filterCategoryId, sort, datePreset, currentMonth]);

  useEffect(() => {
    fetchAllUserData();
  }, [fetchAllUserData]);

  const handleExportCsv = async () => {
    setErrorMessage('');
    try {
      const token = getStoredToken();
      const res = await fetch(`${API_BASE_URL}/transactions/export?format=csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        throw new Error('Failed to export CSV');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transactions.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMessage('Error exporting CSV.');
    }
  };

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

  const totalPages = Math.max(1, Math.ceil(totalTxCount / pageSize));

  return (
    <Layout>
      <div className={styles.dashboard}>
        <div className={styles.headerBlock}>
          <h1 className={styles.title}>
            {t('dashboard.welcome')}, {user.name || user.email}
          </h1>
          <p className={styles.subtitle}>{t('dashboard.overview')}</p>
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
              {t('dashboard.balance')}
            </h2>
            <p className={currentBalance < 0 ? styles.balanceNegative : styles.balancePositive}>
              {formatCurrency(currentBalance, currency, lang)}
            </p>
            <BalanceChart
              chartType="balance"
              title="Your Current Balance"
              balance={currentBalance}
              currency={currency}
              lang={lang}
            />
          </section>

          <section className={styles.card} aria-labelledby="spending-heading">
            <h2 id="spending-heading" className={styles.cardTitle}>
              {t('dashboard.spending')}
            </h2>
            <BalanceChart
              chartType="pie"
              title="Spending Breakdown"
              spendingData={spendingData}
              currency={currency}
              lang={lang}
            />
          </section>

          <section className={`${styles.card} ${styles.fullWidthCard}`} aria-labelledby="cashflow-heading">
            <h2 id="cashflow-heading" className={styles.cardTitle}>
              {t('dashboard.cashflow')}
            </h2>
            {analytics && (
              <div className={styles.kpiRow}>
                <div className={styles.kpiBox}>
                  <p className={styles.kpiLabel}>6-Mo Income</p>
                  <p className={styles.kpiValue}>
                    {formatCurrency(analytics.summary.totalIncome, currency, lang)}
                  </p>
                </div>
                <div className={styles.kpiBox}>
                  <p className={styles.kpiLabel}>6-Mo Expenses</p>
                  <p className={styles.kpiValue}>
                    {formatCurrency(analytics.summary.totalExpense, currency, lang)}
                  </p>
                </div>
                <div className={styles.kpiBox}>
                  <p className={styles.kpiLabel}>{t('dashboard.savingsRate')}</p>
                  <p className={styles.kpiValue}>{analytics.summary.savingsRate}%</p>
                </div>
              </div>
            )}
            <BalanceChart
              chartType="cashflow"
              title="Monthly Income vs. Expenses"
              monthlyData={analytics?.months || []}
              currency={currency}
              lang={lang}
            />
          </section>

          <section className={styles.card} aria-labelledby="add-tx-heading">
            <h2 id="add-tx-heading" className={styles.cardTitle}>
              {t('dashboard.addTx')}
            </h2>
            <div className={styles.btnGroup}>
              <button
                type="button"
                className={styles.toggleBtn}
                aria-expanded={showTransactionForm}
                onClick={() => setShowTransactionForm((prev) => !prev)}
              >
                {showTransactionForm ? t('dashboard.hideForm') : t('dashboard.showForm')}
              </button>
              <button
                type="button"
                className={styles.presetBtn}
                onClick={() => setShowCategoryModal(true)}
              >
                {t('dashboard.manageCategories')}
              </button>
            </div>
            {showTransactionForm && (
              <AddTransactionForm
                categoryRefreshKey={refreshTrigger}
                onTransactionAdded={handleDataRefresh}
              />
            )}
          </section>

          <section className={styles.card} aria-labelledby="quick-actions-heading">
            <h2 id="quick-actions-heading" className={styles.cardTitle}>
              {t('dashboard.quickActions')}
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
                      'Are you sure you want to reset your overall balance to 0? This will not delete transactions.',
                    confirmLabel: 'Reset Balance',
                    run: () =>
                      runClearAction(
                        () => apiClient.put('/transactions/balance/reset'),
                        'Overall balance reset.',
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
                {t('nav.logout')}
              </button>
            </div>
          </section>

          <section
            className={`${styles.card} ${styles.fullWidthCard}`}
            aria-labelledby="recent-tx-heading"
          >
            <div className={styles.toolbar}>
              <h2 id="recent-tx-heading" className={styles.cardTitle}>
                {t('dashboard.recentTx')}
              </h2>
              <div className={styles.btnGroup}>
                <button type="button" className={styles.presetBtn} onClick={handleExportCsv}>
                  {t('dashboard.exportCsv')}
                </button>
                <button
                  type="button"
                  className={styles.presetBtn}
                  onClick={() => setShowImportModal(true)}
                >
                  {t('dashboard.importCsv')}
                </button>
              </div>
            </div>

            <search>
              <div className={styles.filterBar}>
                <div className={styles.filterField}>
                  <label htmlFor={searchId} className={styles.filterLabel}>
                    Search
                  </label>
                  <input
                    id={searchId}
                    type="search"
                    className={styles.filterInput}
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Description or category..."
                  />
                </div>

                <div className={styles.filterField}>
                  <label htmlFor={typeSelectId} className={styles.filterLabel}>
                    Type
                  </label>
                  <select
                    id={typeSelectId}
                    className={styles.filterInput}
                    value={filterType}
                    onChange={(e) => {
                      setFilterType(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>

                <div className={styles.filterField}>
                  <label htmlFor={catSelectId} className={styles.filterLabel}>
                    Category
                  </label>
                  <select
                    id={catSelectId}
                    className={styles.filterInput}
                    value={filterCategoryId}
                    onChange={(e) => {
                      setFilterCategoryId(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.filterField}>
                  <label htmlFor={sortSelectId} className={styles.filterLabel}>
                    Sort
                  </label>
                  <select
                    id={sortSelectId}
                    className={styles.filterInput}
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="date_desc">Newest first</option>
                    <option value="date_asc">Oldest first</option>
                    <option value="amount_desc">Highest amount</option>
                    <option value="amount_asc">Lowest amount</option>
                  </select>
                </div>

                <div className={styles.btnGroup}>
                  {(['all', 'month', '30d', 'ytd'] as DatePreset[]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`${styles.presetBtn} ${
                        datePreset === preset ? styles.presetBtnActive : ''
                      }`}
                      onClick={() => {
                        setDatePreset(preset);
                        setPage(1);
                      }}
                    >
                      {preset === 'all'
                        ? 'All'
                        : preset === 'month'
                          ? 'This Month'
                          : preset === '30d'
                            ? '30d'
                            : 'YTD'}
                    </button>
                  ))}
                </div>
              </div>
            </search>

            <TransactionList
              transactions={transactions}
              currency={currency}
              lang={lang}
              onTransactionChanged={handleDataRefresh}
            />

            {totalPages > 1 && (
              <div className={styles.paginationRow}>
                <button
                  type="button"
                  className={styles.presetBtn}
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className={styles.presetBtn}
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </section>

          <section
            className={`${styles.card} ${styles.fullWidthCard}`}
            aria-labelledby="budgets-heading"
          >
            <h2 id="budgets-heading" className={styles.cardTitle}>
              {t('dashboard.budgets')} ({currentMonth})
            </h2>
            <BudgetsSection
              month={currentMonth}
              budgets={budgets}
              categories={categories}
              currency={currency}
              lang={lang}
              onBudgetSaved={handleDataRefresh}
            />
          </section>

          <section
            className={`${styles.card} ${styles.fullWidthCard}`}
            aria-labelledby="recurring-heading"
          >
            <h2 id="recurring-heading" className={styles.cardTitle}>
              {t('dashboard.recurring')}
            </h2>
            <RecurringSection
              rules={recurringRules}
              categories={categories}
              currency={currency}
              lang={lang}
              onRecurringChanged={handleDataRefresh}
            />
          </section>

          <section
            className={`${styles.card} ${styles.fullWidthCard}`}
            aria-labelledby="goals-heading"
          >
            <h2 id="goals-heading" className={styles.cardTitle}>
              {t('dashboard.goals')}
            </h2>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-expanded={showGoalForm}
              onClick={() => setShowGoalForm((prev) => !prev)}
            >
              {showGoalForm ? t('dashboard.hideForm') : t('dashboard.showForm')}
            </button>
            {showGoalForm && <AddGoalForm onGoalAdded={handleDataRefresh} />}
            <GoalsList
              goals={goals}
              currency={currency}
              lang={lang}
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

      <CsvImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImported={handleDataRefresh}
      />

      <CategoryManagerModal
        isOpen={showCategoryModal}
        categories={categories}
        onClose={() => setShowCategoryModal(false)}
        onChanged={handleDataRefresh}
      />
    </Layout>
  );
}
