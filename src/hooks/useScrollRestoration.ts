import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// 페이지(라우트) 단위로 스크롤 위치를 기억
const scrollPositions = new Map<string, number>();

/**
 목록 페이지에 붙여서 사용
 뒤로가기(POP)로 돌아왔을 때만 저장해둔 위치로 복원
 그 외(새 검색 진입 등)에는 맨 위로 스크롤
 */
export function useScrollRestoration(key: string) {
  const location = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") {
      const saved = scrollPositions.get(key);
      if (saved !== undefined) {
        // 목록이 아직 다 렌더링되지 않았을 수 있으니 다음 프레임에 스크롤
        requestAnimationFrame(() => window.scrollTo(0, saved));
      }
    } else {
      window.scrollTo(0, 0);
    }
    // location.key가 바뀔 때만 실행
  }, [location.key]);

  useEffect(() => {
    const handleSave = () => scrollPositions.set(key, window.scrollY);
    window.addEventListener("beforeunload", handleSave);
    return () => {
      handleSave();
      window.removeEventListener("beforeunload", handleSave);
    };
  }, [key]);
}
