# 하이비츠 프론트엔드 과제 : 도서 검색 서비스

카카오 책 검색 API를 사용한 검색 → 무한스크롤 목록 → 상세 페이지 구현

## 1. 실행 방법

```bash
npm install

# 카카오 개발자 콘솔(https://developers.kakao.com/console/app)에서
# REST API 키를 발급받아 .env 파일에 설정
cp .env.example .env
# .env
# VITE_KAKAO_REST_API_KEY=발급받은_키

npm run dev
```

`npm run build`로 프로덕션 빌드, `npm run preview`로 빌드 결과 확인 가능

## 2. 사용한 API와 선택 이유

**카카오 책 검색 API**를 사용했습니다.

- 카카오 API를 다른 네이버, 알라딘에 비해 학교와 같은 곳에서 두번 정도 사용해 보았기에, 카카오 책 검색 API를 사용하였습니다.
- `size` / `page` 파라미터로 페이지네이션을 지원해서 무한스크롤 구현에 바로 쓸 수 있었습니다.
- 네이버 책 검색 API는 CORS 때문에 브라우저에서 직접 호출이 막혀 있어서(서버 프록시가 필요) 이번 과제처럼 프론트엔드 단독으로 동작해야 하는 경우엔 맞지 않는다고 판단했습니다.

> 참고: 이 API는 클라이언트에서 REST API 키를 그대로 노출하는 구조라 실제 서비스라면 백엔드 프록시를 두는 게 맞지만, 이번 과제 범위(프론트엔드 단독)에서는 `.env`로만 관리했습니다.

## 3. 폴더 구조와 의도

```
src/
  api/                 # 외부 API 호출 + 응답 타입 (컴포넌트가 fetch를 직접 몰라도 되게)
    kakaoBooks.ts
    types.ts
  hooks/                # 재사용 가능한 로직 단위로 분리
    useDebounce.ts        # 검색어 디바운스 (직접 구현)
    useBookSearch.ts       # 검색 상태(로딩/에러/페이지네이션) 전담
    useInfiniteScroll.ts   # IntersectionObserver 래핑
    useRecentSearches.ts   # 최근 검색어 localStorage 동기화
    useScrollRestoration.ts# 뒤로가기 시 스크롤 위치 복원
  components/           # 페이지에 종속되지 않는 UI 단위
    SearchBar.tsx
    RecentSearches.tsx
    BookList.tsx            # 리스트 + 무한스크롤 sentinel + 상태별 분기 조립
    BookCard.tsx
    Skeleton.tsx
    LoadingSpinner.tsx
    ErrorState.tsx
    EmptyState.tsx
  pages/                # 라우트 단위 화면
    SearchPage.tsx
    BookDetailPage.tsx
  styles/
    pages/
    components/
    global.css
  router.tsx
  App.tsx
  main.tsx
```

.tsx 파일과 .css 파일을  따로 구분하여 관리하였습니다. `BookList`가 로딩/에러/빈 결과/무한스크롤을 전부 조립하는 역할을 맡고, `SearchPage`는 "검색어 상태를 들고 있다가 BookList에 넘겨준다"는 역할만 하도록 책임을 나눴습니다.