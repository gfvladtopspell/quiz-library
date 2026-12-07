import { RouteParams } from './types';

// ==========================================
// Зміна поточного хешу маршруту
// ==========================================
export function navigateTo(hash: string): void {
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = hash;
}

// ==========================================
// Запуск потрібного екрана
// ==========================================
export function initRouter(routesHandler: (params: RouteParams) => void): void {
  function handleRoute(): void {
    const rawHash = window.location.hash || '#/';
    const [route, queryString] = rawHash.split('?');
    const params = new URLSearchParams(queryString || '');
    const quizId = params.get('id');

    routesHandler({ route, quizId });
  }

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}