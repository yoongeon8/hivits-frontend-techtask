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

## 4. 무한스크롤 구현 방식 & 중복 요청 방지

- `useInfiniteScroll` 훅에서 `IntersectionObserver`로 목록 맨 아래 sentinel 엘리먼트를 관찰하다가, 화면에 들어오면 `onLoadMore` 콜백을 호출합니다.
- 중복 요청 방지는 두 단계로 처리했습니다.
  1. `useBookSearch` 내부의 `isFetchingRef`(ref라서 리렌더 없이 즉시 최신값 확인 가능)로, 이미 요청이 진행 중이면 `loadMore` 호출을 즉시 무시합니다.
  2. sentinel의 `enabled` 옵션을 `status !== "loading"`이고 `!isEnd`일 때만 `true`로 둬서, 로딩 중이거나 마지막 페이지인 동안은 애초에 observer 콜백이 걸리지 않게 했습니다.
- 마지막 페이지(`meta.is_end === true`)에 도달하면 `isEnd` 상태를 저장해두고, "모든 결과를 불러왔습니다" 문구를 노출하며 sentinel observing을 끕니다.
- 검색어가 바뀌면(`useEffect` 의존성 `[query]`) 페이지를 1로 초기화하고 목록을 비운 뒤 첫 페이지부터 다시 요청합니다.

## 5. 막혔던 지점과 해결 과정

- **디바운스 중 이전 요청이 늦게 도착해 화면을 덮어쓰는 문제**: 빠르게 타이핑하면 이전 검색어의 응답이 최신 검색어 응답보다 늦게 도착해서 목록이 잘못 표시될 수 있었습니다. `AbortController`를 각 요청마다 새로 만들고, 새 요청을 시작하기 직전에 이전 컨트롤러를 `abort()`하는 방식으로 해결했습니다. `AbortError`는 별도로 걸러서 에러 상태로 취급하지 않도록 처리했습니다.
- **상세 페이지 새로고침 시 데이터가 사라지는 문제**: 목록에서 카드 클릭 시 `Link`의 `state`로 책 데이터를 통째로 넘겨서 재요청 없이 바로 렌더링했는데, `/book/:id`로 직접 진입하거나 새로고침하면 `location.state`가 없어서 빈 화면이 떴습니다. 카카오 API가 `target=isbn` 검색을 지원하는 걸 문서에서 확인하고, `state.book`이 없을 때는 URL의 `id`(ISBN)로 다시 조회하는 fallback을 추가해서 해결했습니다.
- **ISBN 값이 두 개(구/신) 공백으로 붙어서 오는 문제**: 카카오 API의 `isbn` 필드가 `"8956746425 9788956746425"` 형태라 그대로 라우트 파라미터로 쓰면 URL이 지저분해지고 문자열도 일정하지 않았습니다. 13자리(신 ISBN)만 뽑아 쓰는 `extractIsbn13` 유틸을 만들어 통일했습니다.
- (해결 못한 부분) 이미지가 없는 책의 `thumbnail`이 빈 문자열로 오는 경우가 있어 "NO IMG" placeholder로 처리했는데, 카카오 API 자체에서 깨진 썸네일 URL을 주는 경우까지는 `onError` 핸들링을 따로 넣지 못했습니다.