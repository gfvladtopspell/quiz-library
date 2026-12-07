'use strict';

import { getQuizzes, saveQuizzes } from './storage.js';

// ==========================================
// Constants for quiz editor
// ==========================================
const editorHeading = document.getElementById('editor-heading');
const quizEditorForm = document.getElementById('quiz-editor-form');
const quizTitleInput = document.getElementById('quiz-title-input');
const quizDescInput = document.getElementById('quiz-desc-input');
const quizImageInput = document.getElementById('quiz-image-input');
const questionsContainer = document.getElementById('questions-container');
const btnAddQuestion = document.getElementById('btn-add-question');

let editingQuizId = null;

// ==========================================
// Функція створення одного блоку питання в DOM
// ==========================================
function addQuestionBlock(questionData = null) {
  const questionIndex = questionsContainer.children.length;
  const questionBlock = document.createElement('div');
  questionBlock.className = 'panel-box question-block';

  const questionText = questionData ? questionData.text : '';
  const options = questionData ? questionData.options : ['', '', '', ''];
  const correctIndex = questionData ? questionData.correctIndex : 0;

  questionBlock.innerHTML = `
    <div class="question-block-header">
      <span class="question-number">Питання #${questionIndex + 1}</span>
      <button type="button" class="btn-icon-danger btn-remove-question">✕ Видалити питання</button>
    </div>

    <div class="form-group">
      <label>Текст питання *</label>
      <input type="text" class="question-text-input" placeholder="Введіть питання..." value="${questionText}" required>
    </div>

    <p class="options-hint">Позначте кружечком правильний варіант відповіді:</p>
    <div class="options-list">
      ${[0, 1, 2, 3].map((optIdx) => `
        <div class="option-edit-row">
          <input type="radio" name="correct-${questionIndex}" value="${optIdx}" ${correctIndex === optIdx ? 'checked' : ''}>
          <input type="text" class="option-text-input" placeholder="Варіант ${optIdx + 1}" value="${options[optIdx] || ''}" required>
        </div>
      `).join('')}
    </div>
  `;

  questionsContainer.appendChild(questionBlock);
}

// ==========================================
// Відкриття редактора для створення нового квізу
// ==========================================
export function setupCreateEditor() {
  editingQuizId = null;
  quizEditorForm.reset();
  questionsContainer.innerHTML = '';
  editorHeading.textContent = 'Створити новий квіз';
  addQuestionBlock();
}

// ==========================================
// Відкриття редактора для редагування квізу
// ==========================================
export function setupEditEditor(quizToEdit) {
  editingQuizId = quizToEdit.id;
  editorHeading.textContent = 'Редагувати квіз';

  quizTitleInput.value = quizToEdit.title;
  quizDescInput.value = quizToEdit.description;
  quizImageInput.value = quizToEdit.image;

  questionsContainer.innerHTML = '';
  for (const question of quizToEdit.questions) {
    addQuestionBlock(question);
  }
}

// ==========================================
// Ініціалізація подій конструктора
// ==========================================
export function initEditor({ onSaved }) {
  // ==========================================
  // Add new question block
  // ==========================================
  btnAddQuestion.addEventListener('click', () => {
    addQuestionBlock();
  });

  // ==========================================
  // Delete question block
  // ==========================================
  questionsContainer.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('.btn-remove-question');
    if (!removeBtn) return;

    // ==========================================
    // Залишаємо мінімум 1 питання
    // ==========================================
    if (questionsContainer.children.length > 1) {
      removeBtn.closest('.question-block').remove();

      // ==========================================
      // Оновлюємо номери питань, якщо було видалено не по порядку
      // ==========================================
      Array.from(questionsContainer.children).forEach((block, idx) => {
        block.querySelector('.question-number').textContent = `Питання #${idx + 1}`;
      });
    }
  });

  // ==========================================
  // Save quiz to localStorage
  // ==========================================
  quizEditorForm.addEventListener('submit', (event) => {
    // ==========================================
    // Зупиняємо перезавантаження сторінки браузером
    // ==========================================
    event.preventDefault();

    // ==========================================
    // Збираємо питання та варіанти відповідей з усіх блоків у конструкторі
    // ==========================================
    const questions = [];
    const questionBlocks = questionsContainer.querySelectorAll('.question-block');

    for (const block of questionBlocks) {
      const questionText = block.querySelector('.question-text-input').value.trim();
      const optionRows = block.querySelectorAll('.option-edit-row');

      const options = [];
      let correctIndex = 0;

      optionRows.forEach((row, index) => {
        const optionText = row.querySelector('.option-text-input').value.trim();
        const isChecked = row.querySelector('input[type="radio"]').checked;

        options.push(optionText);
        if (isChecked) {
          correctIndex = index;
        }
      });

      questions.push({
        text: questionText,
        options: options,
        correctIndex: correctIndex,
      });
    }

    // ==========================================
    // Формуємо об'єкт квізу (зберігаємо старий id при редагуванні або генеруємо новий)
    // ==========================================
    const quizData = {
      id: editingQuizId ? editingQuizId : 'quiz-' + Date.now(),
      title: quizTitleInput.value.trim(),
      description: quizDescInput.value.trim() || 'Опис відсутній',
      image: quizImageInput.value.trim() || './assets/images/card-image.png',
      questions: questions,
    };

    // ==========================================
    // Оновлюємо існуючий квіз або додаємо новий у список
    // ==========================================
    let currentQuizzes = getQuizzes();

    if (editingQuizId) {
      currentQuizzes = currentQuizzes.map((quiz) =>
        quiz.id === editingQuizId ? quizData : quiz
      );
      editingQuizId = null;
    } else {
      currentQuizzes.push(quizData);
    }

    // ==========================================
    // Save to localStorage
    // ==========================================
    saveQuizzes(currentQuizzes);
    onSaved(currentQuizzes);
  });
}