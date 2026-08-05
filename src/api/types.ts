// 카카오 책 검색 API 응답 타입
// https://developers.kakao.com/docs/latest/ko/daum-search/dev-guide#search-book

export interface KakaoBook {
    title: string;
    contents: string;
    url: string;
    isbn: string;
    datetime: string;
    authors: string[];
    publisher: string;
    translators: string[];
    price: number;
    sale_price: number;
    thumbnail: string;
    status: string;
  }
  
  export interface KakaoBookSearchMeta {
    total_count: number;
    pageable_count: number;
    is_end: boolean;
  }
  
  export interface KakaoBookSearchResponse {
    meta: KakaoBookSearchMeta;
    documents: KakaoBook[];
  }
  
  // 카카오 API는 isbn 필드에 "8956746425 9788956746425" 형태로
  // 구/신 ISBN이 공백으로 함께 들어있어 상세 페이지 라우팅용 id로
  // 그대로 쓰기 애매하므로, 신 ISBN(13자리)만 뽑아 id로 사용한다.
  export function extractIsbn13(isbn: string): string {
    const parts = isbn.trim().split(" ");
    const isbn13 = parts.find((p) => p.length === 13);
    return isbn13 ?? parts[parts.length - 1] ?? isbn;
  }
  