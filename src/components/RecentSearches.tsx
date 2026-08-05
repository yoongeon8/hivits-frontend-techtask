import styles from "../styles/components/RecentSearches.module.css";

interface RecentSearchesProps {
  items: string[];
  onSelect: (query: string) => void;
  onRemove: (query: string) => void;
}

export function RecentSearches({
  items,
  onSelect,
  onRemove,
}: RecentSearchesProps) {
  if (items.length === 0) return null;

  return (
    <div className={styles.wrapper}>
      <span className={styles.title}>최근 검색어</span>
      <ul className={styles.list}>
        {items.map((query) => (
          <li key={query} className={styles.chip}>
            <button
              type="button"
              className={styles.chipButton}
              onClick={() => onSelect(query)}
            >
              {query}
            </button>
            <button
              type="button"
              className={styles.removeButton}
              onClick={() => onRemove(query)}
              aria-label={`${query} 최근 검색어 삭제`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
