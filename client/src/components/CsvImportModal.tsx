import React, { useEffect, useId, useRef, useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { CsvImportDryRunResult } from '../api/types';
import styles from './Modal.module.css';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImported: () => void;
}

export default function CsvImportModal({ isOpen, onClose, onImported }: CsvImportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const csvId = useId();
  const fileId = useId();

  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState<CsvImportDryRunResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
    setPreview(null);
    setError('');
  };

  const handleDryRun = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await apiClient.post<CsvImportDryRunResult>('/transactions/import', {
        csvText,
        dryRun: true,
      });
      setPreview(res);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to validate CSV.');
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    setError('');
    setBusy(true);
    try {
      await apiClient.post('/transactions/import', { csvText, dryRun: false });
      setCsvText('');
      setPreview(null);
      onImported();
      onClose();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to import CSV.');
    } finally {
      setBusy(false);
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
          Import Transactions (CSV)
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

        <label htmlFor={fileId} className={styles.label}>
          Upload CSV file (columns: date,category,amount,description)
        </label>
        <input id={fileId} type="file" accept=".csv,text/csv" onChange={handleFileChange} />

        <label htmlFor={csvId} className={styles.label}>
          Or paste CSV content
        </label>
        <textarea
          id={csvId}
          className={styles.textarea}
          value={csvText}
          onChange={(e) => {
            setCsvText(e.target.value);
            setPreview(null);
          }}
          placeholder={'date,category,amount,description\n2026-11-01,Groceries,42.50,Market'}
        />

        {preview && (
          <div role="status" aria-live="polite" className={styles.success}>
            Valid rows: {preview.validCount} / {preview.totalRows} (Invalid: {preview.invalidCount})
          </div>
        )}

        <div className={styles.row}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleDryRun}
            disabled={busy || !csvText.trim()}
          >
            Preview Validation
          </button>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={handleImport}
            disabled={busy || !csvText.trim()}
          >
            Import Transactions
          </button>
        </div>
      </div>
    </dialog>
  );
}
