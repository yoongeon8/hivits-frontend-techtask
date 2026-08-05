import { Link } from "react-router-dom";
import type { KakaoBook } from "../api/types";
import { extractIsbn13 } from "../api/types";
import styles from "../styles/components/BookCard.module.css";

interface BookCardProps {
  book: KakaoBook;
}

export function BookCard({ book }: BookCardProps) {
  const id = extractIsbn13(book.isbn);
  const price = book.sale_price > 0 ? book.sale_price : book.price;

  return (
    <Link to={`/book/${id}`} className={styles.card} state={{ book }}>
      <div className={styles.thumbWrap}>
        {book.thumbnail ? (
          <img
            className={styles.thumb}
            src={book.thumbnail}
            alt={book.title}
            loading="lazy"
          />
        ) : (
          <div className={styles.thumbFallback} aria-hidden="true">
            NO IMG
          </div>
        )}
      </div>

      <div className={styles.body}>
        <span className={styles.callNumber}>{id || "—"}</span>
        <h3 className={styles.title}>{book.title}</h3>
        <p className={styles.authors}>
          {book.authors.join(", ") || "저자 미상"} · {book.publisher}
        </p>
        <p className={styles.contents}>{book.contents}</p>
      </div>

      <div className={styles.stamp}>
        {price > 0 ? `₩${price.toLocaleString()}` : "가격 정보 없음"}
      </div>
    </Link>
  );
}
