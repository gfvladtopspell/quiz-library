import { getHistory, clearHistory } from './storage';
import { escapeHTML } from './utils';

// ==========================================
// History constants from DOM
// ==========================================
const historyListContainer = document.getElementById('history-list') as HTMLElement;
const btnClearHistory = document.getElementById('btn-clear-history') as HTMLButtonElement;

// ==========================================
// Відмальовування списку історії проходжень
// ==========================================
export function renderHistory(): void {
  const historyList = getHistory();
  historyListContainer.innerHTML = '';

  if (historyList.length === 0) {
    btnClearHistory.classList.add('hidden');
    historyListContainer.innerHTML = `
      <div class="empty-state">
        <p>Історія проходжень порожня. Пройди будь-який квіз, щоб побачити свій результат тут!</p>
      </div>`;
    return;
  }

  btnClearHistory.classList.remove('hidden');

  for (const item of historyList) {
    const row = document.createElement('article');
    row.className = 'history-item';

    const safeTitle = escapeHTML(item.quizTitle);
    const safeDate = escapeHTML(item.date);

    row.innerHTML = `
      <div class="history-info">
        <h3 class="history-quiz-title">${safeTitle}</h3>
        <span class="history-date">${safeDate}</span>
      </div>
      <div class="history-score-badge">
        ${item.score} / ${item.total} (${item.percentage}%)
      </div>
    `;

    historyListContainer.appendChild(row);
  }
}

// ==========================================
// Ініціалізація кнопки очищення історії
// ==========================================
export function initHistory(): void {
  btnClearHistory.addEventListener('click', () => {
    clearHistory();
    renderHistory();
  });
}