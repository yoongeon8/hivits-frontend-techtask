import styles from "../styles/components/EmptyState.module.css";

interface EmptyStateProps {
  query: string;
}

export function EmptyState({ query }: EmptyStateProps) {
  return (
    <div className={styles.wrapper}>
      <span className={styles.callNumber}>NOT FOUND</span>
      <p className={styles.message}>
        '<strong>{query}</strong>'에 대한 검색 결과가 없습니다.
      </p>
      <p className={styles.hint}>다른 검색어로 다시 시도해보세요.</p>
    </div>
  );
}
