import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "book-search:recent-queries";
const MAX_ITEMS = 5;

function readFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    // localStorage를 못 쓰는 환경(프라이빗 모드 등)이거나 값이 깨졌을 경우
    return [];
  }
}

export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readFromStorage()
  );

  useEffect(() => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recentSearches));
    } catch (error) {
        console.warn("최근 검색어 저장 실패:", error);
    }
  }, [recentSearches]);

  const addSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const next = [trimmed, ...prev.filter((q) => q !== trimmed)];
      return next.slice(0, MAX_ITEMS);
    });
  }, []);

  const removeSearch = useCallback((query: string) => {
    setRecentSearches((prev) => prev.filter((q) => q !== query));
  }, []);

  const clearSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  return { recentSearches, addSearch, removeSearch, clearSearches };
}
