import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchBar } from "../components/SearchBar";
import { RecentSearches } from "../components/RecentSearches";
import { BookList } from "../components/BookList";
import { useDebounce } from "../hooks/useDebounce";
import { useBookSearch } from "../hooks/useBookSearch";
import { useRecentSearches } from "../hooks/useRecentSearches";
import { useScrollRestoration } from "../hooks/useScrollRestoration";
import styles from "../styles/pages/SearchPage.module.css";

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [input, setInput] = useState(initialQuery);
  const debouncedQuery = useDebounce(input, 400);

  const { books, status, errorMessage, isEnd, loadMore, retry } =
    useBookSearch(debouncedQuery);
  const { recentSearches, addSearch, removeSearch } = useRecentSearches();

  useScrollRestoration("search-page");

  // 디바운스된 검색어를 URL 쿼리스트링(?q=)에 반영 -> 새 탭에서 열어도 같은 결과
  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed }, { replace: true });
      addSearch(trimmed);
    } else {
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  const handleSelectRecent = useCallback((query: string) => {
    setInput(query);
  }, []);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Book Catalog</p>
        <h1 className={styles.title}>도서 검색</h1>
      </header>

      <SearchBar value={input} onChange={setInput} />

      <RecentSearches
        items={recentSearches}
        onSelect={handleSelectRecent}
        onRemove={removeSearch}
      />

      <section className={styles.results}>
        <BookList
          query={debouncedQuery.trim()}
          books={books}
          status={status}
          errorMessage={errorMessage}
          isEnd={isEnd}
          onLoadMore={loadMore}
          onRetry={retry}
        />
      </section>
    </main>
  );
}
