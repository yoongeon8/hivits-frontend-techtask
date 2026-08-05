import styles from "../styles/components/LoadingSpinner.module.css";

interface LoadingSpinnerProps {
  label?: string;
}

export function LoadingSpinner({ label = "불러오는 중" }: LoadingSpinnerProps) {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.label}>{label}…</span>
    </div>
  );
}
