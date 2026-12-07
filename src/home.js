'use strict';

import { getQuizzes, saveQuizzes } from './storage.js';

// ==========================================
// DOM elements constants
// ==========================================
const quizListContainer = document.getElementById('quiz-list');
const quizzesCount = document.getElementById('quizzes-count');
const searchInput = document.getElementById('search-quiz-input');

// ==========================================
// Render quiz card
// ==========================================
export function renderQuizzes(quizzesList) {
  quizListContainer.innerHTML = '';
  quizzesCount.textContent = quizzesList.length;

  // ==========================================
  // Перевірка наявності квізів у списку
  // ==========================================
  if (quizzesList.length === 0) {
    quizListContainer.innerHTML = `
      <div class="empty-state">
        <p>Квізів не знайдено. Спробуй змінити запит або створи новий квіз!</p>
      </div>`;
    return;
  }

  // ==========================================
  // Створення карток квізів
  // ==========================================
  for (const quiz of quizzesList) {
    const card = document.createElement('article');
    card.className = 'quiz-card';

    // ==========================================
    // Оформлення картки
    // ==========================================
    card.innerHTML = `
      <div class="card-cover">
        <img src="${quiz.image}" alt="${quiz.title}">
        <span class="questions-badge">${quiz.questions.length} питань</span>
      </div>
      <div class="card-body">
        <div class="card-top">
          <span class="quiz-tag">Вікторина</span>
        </div>
        <h3 class="quiz-title">${quiz.title}</h3>
        <p class="quiz-desc">${quiz.description}</p>
        <div class="card-actions">
          <button type="button" class="btn btn-play" data-id="${quiz.id}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 18V6l8 6-8 6Z"/>
            </svg>
            Пройти
          </button>
          <button type="button" class="btn btn-edit" data-id="${quiz.id}" title="Редагувати">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z"/>
            </svg>
          </button>
          <button type="button" class="btn btn-danger" data-id="${quiz.id}" title="Видалити">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    quizListContainer.appendChild(card);
  }
}

// ==========================================
// Ініціалізація пошуку та кліків по картках
// ==========================================
export function initHome({ onEditQuiz, onPlayQuiz }) {
  // ==========================================
  // Search functionality
  // ==========================================
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase().trim();
    const filteredQuizzes = getQuizzes().filter((quiz) =>
      quiz.title.toLowerCase().includes(query)
    );
    renderQuizzes(filteredQuizzes);
  });

  // ==========================================
  // Дії на картках квізу
  // ==========================================
  quizListContainer.addEventListener('click', (event) => {
    // ==========================================
    // Перевірка, чи був клік по кнопці всередині картки
    // ==========================================
    const clickedBtn = event.target.closest('button');
    if (!clickedBtn) return;

    const quizId = clickedBtn.dataset.id; // Беремо id обраного квізу

    // ==========================================
    // Delete quiz
    // ==========================================
    if (clickedBtn.classList.contains('btn-danger')) {
      const updatedQuizzes = getQuizzes().filter((quiz) => quiz.id !== quizId);
      saveQuizzes(updatedQuizzes);
      renderQuizzes(updatedQuizzes);
    }

    // ==========================================
    // Change quiz
    // ==========================================
    if (clickedBtn.classList.contains('btn-edit')) {
      const quizToEdit = getQuizzes().find((quiz) => quiz.id === quizId);
      if (quizToEdit) {
        onEditQuiz(quizToEdit);
      }
    }

    // ==========================================
    // Play quiz
    // ==========================================
    if (clickedBtn.classList.contains('btn-play')) {
      const quizToPlay = getQuizzes().find((quiz) => quiz.id === quizId);
      if (quizToPlay) {
        onPlayQuiz(quizToPlay);
      }
    }
  });
}