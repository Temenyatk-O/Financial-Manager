import React, { useId, useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { BudgetItem, Category } from '../api/types';
import { formatCurrency } from '../utils/currency';
import styles from './SectionWidgets.module.css';

interface BudgetsSectionProps {
  month: string;
  budgets: BudgetItem[];
  categories: Category[];
  currency: string;
  lang: string;
  onBudgetSaved: () => void;
}

export default function BudgetsSection({
  month,
  budgets,
  categories,
  currency,
  lang,
  onBudgetSaved,
}: BudgetsSectionProps) {
  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const [categoryId, setCategoryId] = useState('');
  const [monthlyLimit, setMonthlyLimit] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const catSelectId = useId();
  const limitInputId = useId();

  const selectedCatId = categoryId || (expenseCategories[0] ? String(expenseCategories[0].id) : '');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const parsedLimit = Number.parseFloat(monthlyLimit);
    if (!selectedCatId || !Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      setError('Select a category and enter a positive monthly limit.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.put('/budgets', {
        categoryId: Number.parseInt(selectedCatId, 10),
        monthlyLimit: parsedLimit,
        monthYear: month,
      });
      setMonthlyLimit('');
      onBudgetSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to save budget.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {error && (
        <div role="alert" className={styles.errorBanner}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.formRow}>
        <div className={styles.field}>
          <label htmlFor={catSelectId} className={styles.label}>
            Expense Category
          </label>
          <select
            id={catSelectId}
            className={styles.input}
            value={selectedCatId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={saving}
          >
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor={limitInputId} className={styles.label}>
            Monthly Limit ({month})
          </label>
          <input
            id={limitInputId}
            type="number"
            min="0.01"
            step="0.01"
            className={styles.input}
            value={monthlyLimit}
            onChange={(e) => setMonthlyLimit(e.target.value)}
            placeholder="e.g., 500.00"
            required
            disabled={saving}
          />
        </div>

        <button type="submit" className={styles.primaryBtn} disabled={saving}>
          {saving ? 'Saving...' : 'Set Budget'}
        </button>
      </form>

      {budgets.length === 0 ? (
        <p className={styles.empty}>No monthly budgets set for {month} yet.</p>
      ) : (
        <div className={styles.grid}>
          {budgets.map((b) => {
            const pct = Math.min(100, Math.max(0, b.percentage));
            const badgeClass =
              b.status === 'Over Budget'
                ? styles.badgeOver
                : b.status === '80% Warning'
                  ? styles.badgeWarning
                  : styles.badgeOnTrack;

            return (
              <article key={b.id} className={styles.itemCard}>
                <div className={styles.itemHeader}>
                  <h3 className={styles.itemTitle}>{b.categoryName}</h3>
                  <span className={badgeClass}>{b.status}</span>
                </div>
                <p className={styles.meta}>
                  {formatCurrency(b.spent, currency, lang)} /{' '}
                  {formatCurrency(b.monthlyLimit, currency, lang)} ({b.percentage}%)
                </p>
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label={`${b.categoryName} budget usage`}
                  aria-valuenow={Math.round(pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`${styles.progressFill} ${
                      b.status === 'Over Budget' ? styles.progressOver : ''
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
