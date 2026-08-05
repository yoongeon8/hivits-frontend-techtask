import { useEffect, useRef } from "react";

interface UseInfiniteScrollOptions {
  onIntersect: () => void;
  enabled: boolean;
  rootMargin?: string;
}

/**
 * 반환하는 ref를 목록 맨 아래 sentinel 엘리먼트에 붙이면,
 * 해당 엘리먼트가 뷰포트에 들어올 때마다 onIntersect를 호출
 */
export function useInfiniteScroll<T extends HTMLElement>({
  onIntersect,
  enabled,
  rootMargin = "200px",
}: UseInfiniteScrollOptions) {
  const targetRef = useRef<T | null>(null);
  const onIntersectRef = useRef(onIntersect);
  onIntersectRef.current = onIntersect;

  useEffect(() => {
    const node = targetRef.current;
    if (!node || !enabled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onIntersectRef.current();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, rootMargin]);

  return targetRef;
}
