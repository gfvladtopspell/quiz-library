'use strict';

import { getHistory, clearHistory } from './storage.js';

// ==========================================
// History constants from DOM
// ==========================================
const historyListContainer = document.getElementById('history-list');
const btnClearHistory = document.getElementById('btn-clear-history');

// ==========================================
// Відмальовування списку історії проходжень
// ==========================================
export function renderHistory() {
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

    row.innerHTML = `
      <div class="history-info">
        <h3 class="history-quiz-title">${item.quizTitle}</h3>
        <span class="history-date">${item.date}</span>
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
export function initHistory() {
  btnClearHistory.addEventListener('click', () => {
    clearHistory();
    renderHistory();
  });
}