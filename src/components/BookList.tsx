import type { KakaoBook } from "../api/types";
import type { BookSearchStatus } from "../hooks/useBookSearch";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { BookCard } from "./BookCard";
import { SkeletonList } from "./Skeleton";
import { LoadingSpinner } from "./LoadingSpinner";
import { ErrorState } from "./ErrorState";
import { EmptyState } from "./EmptyState";
import styles from "../styles/components/BookList.module.css";

interface BookListProps {
  query: string;
  books: KakaoBook[];
  status: BookSearchStatus;
  errorMessage: string | null;
  isEnd: boolean;
  onLoadMore: () => void;
  onRetry: () => void;
}

export function BookList({
  query,
  books,
  status,
  errorMessage,
  isEnd,
  onLoadMore,
  onRetry,
}: BookListProps) {
  const sentinelRef = useInfiniteScroll<HTMLDivElement>({
    onIntersect: onLoadMore,
    // 목록이 이미 있고, 끝이 아니고, 로딩 중이 아닐 때만 관찰
    enabled: books.length > 0 && !isEnd && status !== "loading",
  });

  // 검색어가 비어있는 초기 상태
  if (status === "idle") {
    return null;
  }

  // 첫 페이지 로딩 중이고 아직 아무 결과도 없을 때 -> 스켈레톤
  if (status === "loading" && books.length === 0) {
    return <SkeletonList />;
  }

  // 첫 페이지 요청이 에러났고 결과가 없을 때 -> 전체 에러 화면
  if (status === "error" && books.length === 0) {
    return <ErrorState message={errorMessage ?? "오류가 발생했습니다."} onRetry={onRetry} />;
  }

  // 정상 응답이지만 결과가 0개 -> 빈 결과 화면
  if (status === "success" && books.length === 0) {
    return <EmptyState query={query} />;
  }

  return (
    <div className={styles.wrapper}>
      <ul className={styles.list}>
        {books.map((book) => (
          <li key={book.isbn || book.title}>
            <BookCard book={book} />
          </li>
        ))}
      </ul>

      {/* 무한스크롤 트리거용 sentinel */}
      <div ref={sentinelRef} className={styles.sentinel} />

      {status === "loading-more" && <LoadingSpinner label="다음 페이지 불러오는 중" />}

      {status === "error" && books.length > 0 && (
        <ErrorState
          message={errorMessage ?? "다음 페이지를 불러오지 못했습니다."}
          onRetry={onRetry}
        />
      )}

      {isEnd && status !== "loading-more" && (
        <p className={styles.endMessage}>모든 결과를 불러왔습니다.</p>
      )}
    </div>
  );
}
