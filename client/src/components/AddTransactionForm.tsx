import React, { useEffect, useId, useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { Category, TransactionType } from '../api/types';
import styles from './AddTransactionForm.module.css';

interface AddTransactionFormProps {
  onTransactionAdded: () => void;
}

export default function AddTransactionForm({ onTransactionAdded }: AddTransactionFormProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [categoryType, setCategoryType] = useState<TransactionType>('expense');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const expenseId = useId();
  const incomeId = useId();
  const amountId = useId();
  const categoryId = useId();
  const dateId = useId();
  const descriptionId = useId();

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ items: Category[] }>(`/categories?type=${categoryType}`)
      .then((data) => {
        if (!active) return;
        setCategories(data.items);
        setSelectedCategory(data.items.length > 0 ? String(data.items[0].id) : '');
      })
      .catch(() => {
        if (!active) return;
        setCategories([]);
        setSelectedCategory('');
      });

    return () => {
      active = false;
    };
  }, [categoryType]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    const parsedAmount = Number.parseFloat(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || !selectedCategory || !date) {
      setErrorMessage('Please enter a valid positive amount, category, and date.');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/transactions', {
        categoryId: Number.parseInt(selectedCategory, 10),
        amount: parsedAmount,
        description: description.trim() || null,
        date,
      });

      setStatusMessage('Transaction added successfully.');
      setAmount('');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      onTransactionAdded();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Network error adding transaction.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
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

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Transaction Type</legend>
        <div className={styles.radioRow}>
          <label htmlFor={expenseId} className={styles.radioLabel}>
            <input
              type="radio"
              id={expenseId}
              name="transactionType"
              value="expense"
              checked={categoryType === 'expense'}
              onChange={() => setCategoryType('expense')}
            />
            <span>Expense</span>
          </label>

          <label htmlFor={incomeId} className={styles.radioLabel}>
            <input
              type="radio"
              id={incomeId}
              name="transactionType"
              value="income"
              checked={categoryType === 'income'}
              onChange={() => setCategoryType('income')}
            />
            <span>Income</span>
          </label>
        </div>
      </fieldset>

      <div className={styles.field}>
        <label htmlFor={amountId} className={styles.label}>
          Amount <span aria-hidden="true">*</span>
        </label>
        <input
          id={amountId}
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          className={styles.input}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g., 50.00"
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={categoryId} className={styles.label}>
          Category <span aria-hidden="true">*</span>
        </label>
        <select
          id={categoryId}
          name="categoryId"
          className={styles.input}
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          required
          disabled={submitting}
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={dateId} className={styles.label}>
          Date <span aria-hidden="true">*</span>
        </label>
        <input
          id={dateId}
          name="date"
          type="date"
          className={styles.input}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={descriptionId} className={styles.label}>
          Description (Optional)
        </label>
        <textarea
          id={descriptionId}
          name="description"
          className={`${styles.input} ${styles.textarea}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          maxLength={255}
          placeholder="e.g., Weekly groceries"
          disabled={submitting}
        />
      </div>

      <button type="submit" className={styles.submitBtn} disabled={submitting}>
        {submitting ? 'Adding...' : 'Add Transaction'}
      </button>
    </form>
  );
}
