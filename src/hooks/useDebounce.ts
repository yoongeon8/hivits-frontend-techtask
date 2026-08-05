import { useEffect, useState } from "react";

/**
 * 값이 delay(ms) 동안 변하지 않을 때만 최신 값을 반영
 */
export function useDebounce<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delay);

    // 값이 다시 바뀌면 이전 타이머를 취소
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
