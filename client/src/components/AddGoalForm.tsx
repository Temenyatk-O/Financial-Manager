import React, { useId, useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import styles from './AddGoalForm.module.css';

interface AddGoalFormProps {
  onGoalAdded: () => void;
}

export default function AddGoalForm({ onGoalAdded }: AddGoalFormProps) {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [deadline, setDeadline] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameId = useId();
  const targetId = useId();
  const currentId = useId();
  const monthlyId = useId();
  const deadlineId = useId();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    const parsedTarget = Number.parseFloat(targetAmount);
    const parsedCurrent = currentAmount === '' ? 0 : Number.parseFloat(currentAmount);
    const parsedMonthly = monthlyContribution === '' ? null : Number.parseFloat(monthlyContribution);

    if (!name.trim() || !Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setErrorMessage('Goal name and a positive target amount are required.');
      return;
    }

    if (!Number.isFinite(parsedCurrent) || parsedCurrent < 0) {
      setErrorMessage('Current amount must be 0 or greater.');
      return;
    }

    if (parsedMonthly !== null && (!Number.isFinite(parsedMonthly) || parsedMonthly < 0)) {
      setErrorMessage('Monthly contribution must be 0 or greater.');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/goals', {
        name: name.trim(),
        targetAmount: parsedTarget,
        currentAmount: parsedCurrent,
        monthlyContribution: parsedMonthly,
        deadline: deadline || null,
      });

      setStatusMessage('Goal added successfully.');
      setName('');
      setTargetAmount('');
      setCurrentAmount('0');
      setMonthlyContribution('');
      setDeadline('');
      onGoalAdded();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Network error adding goal.');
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

      <div className={styles.field}>
        <label htmlFor={nameId} className={styles.label}>
          Goal Name <span aria-hidden="true">*</span>
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Emergency Fund"
          maxLength={100}
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={targetId} className={styles.label}>
          Target Amount <span aria-hidden="true">*</span>
        </label>
        <input
          id={targetId}
          name="targetAmount"
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          className={styles.input}
          value={targetAmount}
          onChange={(e) => setTargetAmount(e.target.value)}
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={currentId} className={styles.label}>
          Current Saved Amount
        </label>
        <input
          id={currentId}
          name="currentAmount"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          className={styles.input}
          value={currentAmount}
          onChange={(e) => setCurrentAmount(e.target.value)}
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={monthlyId} className={styles.label}>
          Monthly Contribution (Optional)
        </label>
        <input
          id={monthlyId}
          name="monthlyContribution"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          className={styles.input}
          value={monthlyContribution}
          onChange={(e) => setMonthlyContribution(e.target.value)}
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={deadlineId} className={styles.label}>
          Deadline (Optional)
        </label>
        <input
          id={deadlineId}
          name="deadline"
          type="date"
          className={styles.input}
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          disabled={submitting}
        />
      </div>

      <button type="submit" className={styles.submitBtn} disabled={submitting}>
        {submitting ? 'Adding...' : 'Add Goal'}
      </button>
    </form>
  );
}
