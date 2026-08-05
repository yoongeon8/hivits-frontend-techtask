import styles from "../styles/components/Skeleton.module.css";

export function SkeletonCard() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.thumb} />
      <div className={styles.lines}>
        <div className={`${styles.line} ${styles.short}`} />
        <div className={styles.line} />
        <div className={`${styles.line} ${styles.medium}`} />
        <div className={`${styles.line} ${styles.medium}`} />
      </div>
    </div>
  );
}

interface SkeletonListProps {
  count?: number;
}

export function SkeletonList({ count = 5 }: SkeletonListProps) {
  return (
    <div className={styles.list} role="status" aria-label="검색 결과 불러오는 중">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
