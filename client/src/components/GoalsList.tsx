import { useState } from 'react';
import { apiClient, ApiClientError } from '../api/client';
import type { Goal } from '../api/types';
import styles from './GoalsList.module.css';

interface GoalsListProps {
  goals: Goal[];
  onGoalUpdated: () => void;
  onGoalDeleted: () => void;
}

export default function GoalsList({ goals, onGoalUpdated, onGoalDeleted }: GoalsListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editTarget, setEditTarget] = useState('');
  const [editCurrent, setEditCurrent] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  if (!goals || goals.length === 0) {
    return <p className={styles.empty}>No financial goals set yet. Start saving!</p>;
  }

  const startEdit = (goal: Goal) => {
    setError('');
    setEditingId(goal.id);
    setEditName(goal.name);
    setEditTarget(String(goal.targetAmount));
    setEditCurrent(String(goal.currentAmount));
  };

  const handleSave = async (goalId: number) => {
    setError('');
    const parsedTarget = Number.parseFloat(editTarget);
    const parsedCurrent = Number.parseFloat(editCurrent);

    if (!editName.trim() || !Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setError('Goal name and positive target amount are required.');
      return;
    }
    if (!Number.isFinite(parsedCurrent) || parsedCurrent < 0) {
      setError('Current amount must be 0 or greater.');
      return;
    }

    setBusyId(goalId);
    try {
      await apiClient.put(`/goals/${goalId}`, {
        name: editName.trim(),
        targetAmount: parsedTarget,
        currentAmount: parsedCurrent,
      });
      setEditingId(null);
      onGoalUpdated();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to update goal.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (goalId: number) => {
    setError('');
    setBusyId(goalId);
    try {
      await apiClient.delete(`/goals/${goalId}`);
      onGoalDeleted();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to delete goal.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      {error && (
        <div role="alert" className={styles.errorBanner}>
          {error}
        </div>
      )}

      <div className={styles.list}>
        {goals.map((goal) => {
          const isEditing = editingId === goal.id;
          const isBusy = busyId === goal.id;
          const safeTarget = goal.targetAmount > 0 ? goal.targetAmount : 0;
          const currentAmount = Math.max(0, goal.currentAmount);
          const rawPct = safeTarget > 0 ? (currentAmount / safeTarget) * 100 : 0;
          const progressPct = Math.min(100, Math.max(0, Math.round(rawPct * 10) / 10));
          const remaining = Math.max(0, safeTarget - currentAmount);
          const deadlineText = goal.deadline ? String(goal.deadline).slice(0, 10) : 'N/A';

          return (
            <article key={goal.id} className={styles.card}>
              {isEditing ? (
                <div className={styles.editGrid}>
                  <div className={styles.field}>
                    <label htmlFor={`goal-name-${goal.id}`} className={styles.label}>
                      Goal Name
                    </label>
                    <input
                      id={`goal-name-${goal.id}`}
                      type="text"
                      className={styles.input}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      disabled={isBusy}
                    />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor={`goal-target-${goal.id}`} className={styles.label}>
                      Target Amount
                    </label>
                    <input
                      id={`goal-target-${goal.id}`}
                      type="number"
                      min="0.01"
                      step="0.01"
                      className={styles.input}
                      value={editTarget}
                      onChange={(e) => setEditTarget(e.target.value)}
                      disabled={isBusy}
                    />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor={`goal-current-${goal.id}`} className={styles.label}>
                      Current Amount
                    </label>
                    <input
                      id={`goal-current-${goal.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      className={styles.input}
                      value={editCurrent}
                      onChange={(e) => setEditCurrent(e.target.value)}
                      disabled={isBusy}
                    />
                  </div>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.saveBtn}
                      onClick={() => handleSave(goal.id)}
                      disabled={isBusy}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className={styles.cancelBtn}
                      onClick={() => setEditingId(null)}
                      disabled={isBusy}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.goalTitle}>{goal.name}</h3>
                  </div>

                  <p className={styles.detail}>
                    Target: <span className={styles.detailValue}>${safeTarget.toFixed(2)}</span>
                  </p>
                  <p className={styles.detail}>
                    Saved: <span className={styles.detailValue}>${currentAmount.toFixed(2)}</span>
                  </p>
                  <p className={styles.detail}>
                    Monthly Contribution:{' '}
                    <span className={styles.detailValue}>
                      {goal.monthlyContribution !== null
                        ? `$${goal.monthlyContribution.toFixed(2)}`
                        : 'N/A'}
                    </span>
                  </p>
                  <p className={styles.detail}>
                    Deadline: <span className={styles.detailValue}>{deadlineText}</span>
                  </p>

                  <div
                    className={styles.progressTrack}
                    role="progressbar"
                    aria-label={`${goal.name} progress`}
                    aria-valuenow={progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
                  </div>

                  <p className={styles.progressLabel}>
                    {progressPct}% —{' '}
                    {progressPct >= 100
                      ? 'Goal Achieved!'
                      : `$${remaining.toFixed(2)} remaining`}
                  </p>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.editBtn}
                      aria-label={`Edit goal ${goal.name}`}
                      onClick={() => startEdit(goal)}
                      disabled={isBusy}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      aria-label={`Delete goal ${goal.name}`}
                      onClick={() => handleDelete(goal.id)}
                      disabled={isBusy}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
