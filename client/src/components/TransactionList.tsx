import { useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { Transaction } from '../api/types';
import { formatCurrency } from '../utils/currency';
import styles from './TransactionList.module.css';

interface TransactionListProps {
  transactions: Transaction[];
  currency?: string;
  lang?: string;
  onTransactionChanged: () => void;
}

export default function TransactionList({
  transactions,
  currency = 'USD',
  lang = 'EN',
  onTransactionChanged,
}: TransactionListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDate, setEditDate] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  if (!transactions || transactions.length === 0) {
    return <p className={styles.empty}>No transactions recorded yet.</p>;
  }

  const startEdit = (tx: Transaction) => {
    setError('');
    setEditingId(tx.id);
    setEditAmount(String(tx.amount));
    setEditDescription(tx.description ?? '');
    setEditDate(String(tx.date).slice(0, 10));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setError('');
  };

  const handleSave = async (txId: number) => {
    setError('');
    const parsed = Number.parseFloat(editAmount);
    if (!Number.isFinite(parsed) || parsed <= 0 || !editDate) {
      setError('Amount must be greater than 0 and date is required.');
      return;
    }

    setBusyId(txId);
    try {
      await apiClient.put(`/transactions/${txId}`, {
        amount: parsed,
        description: editDescription.trim() || null,
        date: editDate,
      });
      setEditingId(null);
      onTransactionChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to update transaction.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (txId: number) => {
    setError('');
    setBusyId(txId);
    try {
      await apiClient.delete(`/transactions/${txId}`);
      onTransactionChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to delete transaction.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={styles.tableWrapper}>
      {error && (
        <div role="alert" className={styles.errorBanner}>
          {error}
        </div>
      )}

      <table className={styles.table}>
        <caption className="sr-only">Recent Transactions</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.th}>
              Date
            </th>
            <th scope="col" className={styles.th}>
              Category
            </th>
            <th scope="col" className={styles.th}>
              Description
            </th>
            <th scope="col" className={styles.th}>
              Type
            </th>
            <th scope="col" className={styles.th}>
              Amount
            </th>
            <th scope="col" className={styles.th}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isEditing = editingId === tx.id;
            const isBusy = busyId === tx.id;
            const formattedDate = String(tx.date).slice(0, 10);

            return (
              <tr key={tx.id} className={styles.tr}>
                <td className={styles.td}>
                  {isEditing ? (
                    <input
                      type="date"
                      aria-label={`Edit date for ${tx.categoryName}`}
                      className={styles.inlineInput}
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      disabled={isBusy}
                    />
                  ) : (
                    formattedDate
                  )}
                </td>
                <td className={styles.td}>{tx.categoryName}</td>
                <td className={styles.td}>
                  {isEditing ? (
                    <input
                      type="text"
                      aria-label={`Edit description for ${tx.categoryName}`}
                      className={styles.inlineInput}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      maxLength={255}
                      disabled={isBusy}
                    />
                  ) : (
                    tx.description || '-'
                  )}
                </td>
                <td className={styles.td}>
                  <span className={tx.type === 'income' ? styles.badgeIncome : styles.badgeExpense}>
                    {tx.type}
                  </span>
                </td>
                <td
                  className={`${styles.td} ${
                    tx.type === 'income' ? styles.amountIncome : styles.amountExpense
                  }`}
                >
                  {isEditing ? (
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      aria-label={`Edit amount for ${tx.categoryName}`}
                      className={styles.inlineInput}
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      disabled={isBusy}
                    />
                  ) : (
                    formatCurrency(tx.amount, currency, lang)
                  )}
                </td>
                <td className={styles.td}>
                  <div className={styles.actionsCell}>
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          className={styles.saveBtn}
                          onClick={() => handleSave(tx.id)}
                          disabled={isBusy}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className={styles.cancelBtn}
                          onClick={cancelEdit}
                          disabled={isBusy}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={styles.editBtn}
                          aria-label={`Edit transaction ${tx.description || tx.categoryName}`}
                          onClick={() => startEdit(tx)}
                          disabled={isBusy}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          aria-label={`Delete transaction ${tx.description || tx.categoryName}`}
                          onClick={() => handleDelete(tx.id)}
                          disabled={isBusy}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
