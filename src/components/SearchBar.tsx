import type { ChangeEvent } from "react";
import styles from "../styles/components/SearchBar.module.css";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "책 제목을 검색해보세요",
}: SearchBarProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={styles.wrapper}>
      <label className={styles.label} htmlFor="book-search-input">
        Catalog Search
      </label>
      <input
        id="book-search-input"
        className={styles.input}
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        aria-label="책 제목 검색"
      />
    </div>
  );
}
