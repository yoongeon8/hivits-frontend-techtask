import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { BookApiError, getBookByIsbn } from "../api/kakaoBook";
import type { KakaoBook } from "../api/types";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorState } from "../components/ErrorState";
import styles from "../styles/pages/BookDetailPage.module.css";

interface LocationState {
  book?: KakaoBook;
}

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateBook = (location.state as LocationState | null)?.book ?? null;

  const [book, setBook] = useState<KakaoBook | null>(stateBook);
  const [status, setStatus] = useState<"idle" | "loading" | "error">(
    stateBook ? "idle" : "loading"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    // 목록에서 클릭해 넘어온 경우(state.book 존재)는 다시 조회하지 않는다.
    if (stateBook || !id) return;

    const controller = new AbortController();

    async function fetchDetail() {
      setStatus("loading");
      setErrorMessage(null);
      try {
        const result = await getBookByIsbn(id as string, controller.signal);
        if (!result) {
          setStatus("error");
          setErrorMessage("해당 도서를 찾을 수 없습니다.");
          return;
        }
        setBook(result);
        setStatus("idle");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message =
          err instanceof BookApiError ? err.message : "도서 정보를 불러오지 못했습니다.";
        setErrorMessage(message);
        setStatus("error");
      }
    }

    fetchDetail();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <main className={styles.page}>
      <Link to="/" className={styles.backLink}>
        ← 목록으로
      </Link>

      {status === "loading" && <LoadingSpinner label="도서 정보 불러오는 중" />}

      {status === "error" && (
        <ErrorState
          message={errorMessage ?? "오류가 발생했습니다."}
          onRetry={() => window.location.reload()}
        />
      )}

      {book && (
        <article className={styles.card}>
          <div className={styles.thumbWrap}>
            {book.thumbnail ? (
              <img src={book.thumbnail} alt={book.title} className={styles.thumb} />
            ) : (
              <div className={styles.thumbFallback}>NO IMAGE</div>
            )}
          </div>

          <div className={styles.info}>
            <span className={styles.callNumber}>{id}</span>
            <h1 className={styles.title}>{book.title}</h1>
            <p className={styles.meta}>
              {book.authors.join(", ") || "저자 미상"} · {book.publisher}
              {book.translators.length > 0 && ` · 역: ${book.translators.join(", ")}`}
            </p>
            <p className={styles.date}>
              {book.datetime ? book.datetime.slice(0, 10) : "출간일 미상"}
            </p>

            <div className={styles.stampRow}>
              <span className={styles.stamp}>
                정가 {book.price > 0 ? `₩${book.price.toLocaleString()}` : "정보 없음"}
              </span>
              {book.sale_price > 0 && (
                <span className={`${styles.stamp} ${styles.stampSale}`}>
                  판매가 ₩{book.sale_price.toLocaleString()}
                </span>
              )}
              <span className={styles.stamp}>{book.status || "판매 상태 미상"}</span>
            </div>

            <p className={styles.contents}>{book.contents || "책 소개가 없습니다."}</p>

            {book.url && (
              <a
                href={book.url}
                target="_blank"
                rel="noreferrer"
                className={styles.externalLink}
              >
                카카오 책 페이지에서 보기 →
              </a>
            )}
          </div>
        </article>
      )}
    </main>
  );
}
