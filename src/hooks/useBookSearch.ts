import { useCallback, useEffect, useRef, useState } from "react";
import { BookApiError, searchBooks } from "../api/kakaoBook";
import type { KakaoBook } from "../api/types";

export type BookSearchStatus =
  | "idle" // 검색어 없음
  | "loading" // 첫 페이지 로딩 중
  | "loading-more" // 다음 페이지 로딩 중
  | "error"
  | "success";

interface UseBookSearchResult {
  books: KakaoBook[];
  status: BookSearchStatus;
  errorMessage: string | null;
  isEnd: boolean;
  loadMore: () => void;
  retry: () => void;
}

const PAGE_SIZE = 10;

export function useBookSearch(query: string): UseBookSearchResult {
  const [books, setBooks] = useState<KakaoBook[]>([]);
  const [status, setStatus] = useState<BookSearchStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isEnd, setIsEnd] = useState(false);

  // 렌더링을 트리거하지 않아도 되는 값들은 ref로 관리
  const pageRef = useRef(1);
  const abortRef = useRef<AbortController | null>(null);
  // 중복 요청 방지: 현재 요청이 진행 중인지 여부 확인
  const isFetchingRef = useRef(false);

  const fetchPage = useCallback(
    async (pageToFetch: number, isFirstPage: boolean) => {
      const trimmed = query.trim();
      if (!trimmed) return;

      // 이전 요청이 남아있다면 취소하고 새 요청을 시작
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      isFetchingRef.current = true;
      setStatus(isFirstPage ? "loading" : "loading-more");
      setErrorMessage(null);

      try {
        const res = await searchBooks({
          query: trimmed,
          page: pageToFetch,
          size: PAGE_SIZE,
          signal: controller.signal,
        });

        setBooks((prev) =>
          isFirstPage ? res.documents : [...prev, ...res.documents]
        );
        setIsEnd(res.meta.is_end);
        pageRef.current = pageToFetch;
        setStatus("success");
      } catch (err) {
        // 사용자가 타이핑을 이어가서 취소된 요청은 에러로 취급 X
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof BookApiError
            ? err.message
            : "알 수 없는 오류가 발생했습니다.";
        setErrorMessage(message);
        setStatus("error");
      } finally {
        isFetchingRef.current = false;
      }
    },
    [query]
  );

  // 검색어(디바운스된 값)가 바뀌면 목록을 초기화하고 첫 페이지부터 다시 조회
  useEffect(() => {
    const trimmed = query.trim();
    pageRef.current = 1;
    setIsEnd(false);
    setBooks([]);

    if (!trimmed) {
      abortRef.current?.abort();
      setStatus("idle");
      setErrorMessage(null);
      return;
    }

    fetchPage(1, true);

    return () => {
      abortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const loadMore = useCallback(() => {
    if (isFetchingRef.current || isEnd || status === "error") return;
    if (!query.trim()) return;
    fetchPage(pageRef.current + 1, false);
  }, [fetchPage, isEnd, query, status]);

  const retry = useCallback(() => {
    // 첫 페이지 에러든, 다음 페이지 에러든 마지막으로 실패한 페이지부터 재시도
    const isFirstPage = books.length === 0;
    fetchPage(isFirstPage ? 1 : pageRef.current + 1, isFirstPage);
  }, [books.length, fetchPage]);

  return { books, status, errorMessage, isEnd, loadMore, retry };
}
