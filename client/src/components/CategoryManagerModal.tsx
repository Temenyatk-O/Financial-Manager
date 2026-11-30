import React, { useEffect, useId, useRef, useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { Category, TransactionType } from '../api/types';
import styles from './Modal.module.css';

interface CategoryManagerModalProps {
  isOpen: boolean;
  categories: Category[];
  onClose: () => void;
  onChanged: () => void;
}

export default function CategoryManagerModal({
  isOpen,
  categories,
  onClose,
  onChanged,
}: CategoryManagerModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const nameId = useId();
  const typeId = useId();

  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return;
    setBusy(true);
    try {
      await apiClient.post('/categories', { name: name.trim(), type });
      setName('');
      onChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to create category.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError('');
    try {
      await apiClient.delete(`/categories/${id}`);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to delete category.');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className={styles.header}>
        <h1 id={titleId} className={styles.title}>
          Manage Categories
        </h1>
        <button type="button" className={styles.closeBtn} onClick={onClose} autoFocus>
          Close
        </button>
      </div>

      <div className={styles.body}>
        {error && (
          <div role="alert" className={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className={styles.row}>
          <label htmlFor={nameId} className="sr-only">
            Category name
          </label>
          <input
            id={nameId}
            type="text"
            className={styles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New category name"
            maxLength={50}
            required
            disabled={busy}
          />
          <label htmlFor={typeId} className="sr-only">
            Category type
          </label>
          <select
            id={typeId}
            className={styles.input}
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            disabled={busy}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <button type="submit" className={styles.primaryBtn} disabled={busy}>
            Add Category
          </button>
        </form>

        <ul className={styles.list}>
          {categories.map((c) => (
            <li key={c.id} className={styles.listItem}>
              <span>
                {c.name} ({c.type}) {c.isCustom ? '· Custom' : '· Default'}
              </span>
              {c.isCustom && (
                <button
                  type="button"
                  className={styles.dangerBtn}
                  onClick={() => handleDelete(c.id)}
                >
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
