import React, { useId, useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { Category, RecurringFrequency, RecurringRule } from '../api/types';
import { formatCurrency } from '../utils/currency';
import styles from './SectionWidgets.module.css';

interface RecurringSectionProps {
  rules: RecurringRule[];
  categories: Category[];
  currency: string;
  lang: string;
  onRecurringChanged: () => void;
}

export default function RecurringSection({
  rules,
  categories,
  currency,
  lang,
  onRecurringChanged,
}: RecurringSectionProps) {
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<RecurringFrequency>('monthly');
  const [nextRunDate, setNextRunDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const catId = useId();
  const amountId = useId();
  const freqId = useId();
  const dateId = useId();
  const descId = useId();

  const selectedCat = categoryId || (categories[0] ? String(categories[0].id) : '');

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const parsedAmount = Number.parseFloat(amount);
    if (!selectedCat || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || !nextRunDate) {
      setError('Category, positive amount, and next run date are required.');
      return;
    }

    setBusy(true);
    try {
      await apiClient.post('/recurring', {
        categoryId: Number.parseInt(selectedCat, 10),
        amount: parsedAmount,
        description: description.trim() || null,
        frequency,
        nextRunDate,
        active: true,
      });
      setAmount('');
      setDescription('');
      onRecurringChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to create recurring rule.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (rule: RecurringRule) => {
    setError('');
    try {
      await apiClient.patch(`/recurring/${rule.id}`, { active: !rule.active });
      onRecurringChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to update recurring rule.');
    }
  };

  const handleDelete = async (ruleId: number) => {
    setError('');
    try {
      await apiClient.delete(`/recurring/${ruleId}`);
      onRecurringChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to delete recurring rule.');
    }
  };

  return (
    <div>
      {error && (
        <div role="alert" className={styles.errorBanner}>
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className={styles.formRow}>
        <div className={styles.field}>
          <label htmlFor={catId} className={styles.label}>
            Category
          </label>
          <select
            id={catId}
            className={styles.input}
            value={selectedCat}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={busy}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor={amountId} className={styles.label}>
            Amount
          </label>
          <input
            id={amountId}
            type="number"
            min="0.01"
            step="0.01"
            className={styles.input}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            disabled={busy}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor={freqId} className={styles.label}>
            Frequency
          </label>
          <select
            id={freqId}
            className={styles.input}
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as RecurringFrequency)}
            disabled={busy}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor={dateId} className={styles.label}>
            Next Run Date
          </label>
          <input
            id={dateId}
            type="date"
            className={styles.input}
            value={nextRunDate}
            onChange={(e) => setNextRunDate(e.target.value)}
            required
            disabled={busy}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor={descId} className={styles.label}>
            Description
          </label>
          <input
            id={descId}
            type="text"
            className={styles.input}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={255}
            disabled={busy}
          />
        </div>

        <button type="submit" className={styles.primaryBtn} disabled={busy}>
          Add Rule
        </button>
      </form>

      {rules.length === 0 ? (
        <p className={styles.empty}>No recurring rules configured yet.</p>
      ) : (
        <div className={styles.grid}>
          {rules.map((r) => (
            <article key={r.id} className={styles.itemCard}>
              <div className={styles.itemHeader}>
                <h3 className={styles.itemTitle}>{r.description || r.categoryName}</h3>
                <span className={r.active ? styles.badgeOnTrack : styles.badgeWarning}>
                  {r.active ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className={styles.meta}>
                {r.categoryName} · {r.frequency} · {formatCurrency(r.amount, currency, lang)}
              </p>
              <p className={styles.meta}>Next run: {r.nextRunDate}</p>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => handleToggle(r)}
                >
                  {r.active ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  className={styles.dangerBtn}
                  onClick={() => handleDelete(r.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
