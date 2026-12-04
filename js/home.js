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
          <button type="button" class="btn btn-play" data-id="${quiz.id}">▶ Пройти</button>
          <button type="button" class="btn btn-edit" data-id="${quiz.id}" title="Редагувати">✏️</button>
          <button type="button" class="btn btn-danger" data-id="${quiz.id}" title="Видалити">🗑️</button>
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