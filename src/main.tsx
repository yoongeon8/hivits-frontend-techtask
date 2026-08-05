import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import "./styles/global.css";
import App from './App.tsx';

// 뒤로가기 시 스크롤 위치를 useScrollRestoration 훅에서 직접 제어하기 위해
// 브라우저 기본 스크롤 복원 동작은 꺼둠.
if("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
