import type { KakaoBookSearchResponse } from "./types";

const BASE_URL = "https://dapi.kakao.com/v3/search/book";
const REST_API_KEY = import.meta.env.VITE_KAKAO_REST_API_KEY as
  | string
  | undefined;

export class BookApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "BookApiError";
    this.status = status;
  }
}

interface SearchBooksParams {
  query: string;
  page: number;
  size?: number;
  signal?: AbortSignal;
}

export async function searchBooks({
  query,
  page,
  size = 10,
  signal,
}: SearchBooksParams): Promise<KakaoBookSearchResponse> {
  if (!REST_API_KEY) {
    throw new BookApiError(
      "카카오 REST API 키가 설정되지 않았습니다. .env 파일을 확인해주세요."
    );
  }

  const url = new URL(BASE_URL);
  url.searchParams.set("query", query);
  url.searchParams.set("page", String(page));
  url.searchParams.set("size", String(size));
  url.searchParams.set("target", "title");

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `KakaoAK ${REST_API_KEY}`,
    },
    signal,
  });

  if (!res.ok) {
    throw new BookApiError(
      `도서 검색에 실패했습니다. (${res.status})`,
      res.status
    );
  }

  return (await res.json()) as KakaoBookSearchResponse;
}

/**
 * 상세 페이지에 새로고침/직접 진입한 경우, 목록에서 넘겨받은 state가 없으므로
 * ISBN으로 다시 조회한다. 카카오 책 검색 API는 target=isbn 검색을 지원한다.
 */
export async function getBookByIsbn(isbn: string, signal?: AbortSignal) {
  if (!REST_API_KEY) {
    throw new BookApiError(
      "카카오 REST API 키가 설정되지 않았습니다. .env 파일을 확인해주세요."
    );
  }

  const url = new URL(BASE_URL);
  url.searchParams.set("query", isbn);
  url.searchParams.set("target", "isbn");

  const res = await fetch(url.toString(), {
    headers: { Authorization: `KakaoAK ${REST_API_KEY}` },
    signal,
  });

  if (!res.ok) {
    throw new BookApiError(`도서 조회에 실패했습니다. (${res.status})`, res.status);
  }

  const data = (await res.json()) as KakaoBookSearchResponse;
  return data.documents[0] ?? null;
}
