'use strict';

import { getQuizzes, saveTheme, getSavedTheme } from './storage.js';
import { renderQuizzes, initHome } from './home.js';
import { setupCreateEditor, setupEditEditor, initEditor } from './editor.js';
import { startQuiz, initPlay } from './play.js';

// ==========================================
// Views constants from DOM
// ==========================================
const viewHome = document.getElementById('view-home');
const viewEditor = document.getElementById('view-editor');
const viewPlay = document.getElementById('view-play');
const viewResult = document.getElementById('view-result');
const viewSections = document.querySelectorAll('.view-section');

// ==========================================
// Buttons constants from DOM
// ==========================================
const btnCreateQuiz = document.getElementById('btn-go-create');
const btnLogo = document.getElementById('logo-btn');
const btnBackHomeFromEditor = document.getElementById('btn-back-home');
const btnQuitQuiz = document.getElementById('btn-quit-quiz');
const btnBackHomeFromResult = document.getElementById('btn-result-home');

// ==========================================
// View switching and initial view setup
// ==========================================
function showView(targetView) {
  for (const selections of viewSections) {
    selections.classList.add('hidden');
  }
  targetView.classList.remove('hidden');
}

// ==========================================
// Theme toggle
// ==========================================
const themeToggle = document.getElementById('theme-toggle');

if (getSavedTheme() === 'dark') {
  document.body.classList.add('dark-theme');
  themeToggle.checked = true;
}

themeToggle.addEventListener('change', () => {
  if (themeToggle.checked) {
    document.body.classList.add('dark-theme');
    saveTheme('dark');
  } else {
    document.body.classList.remove('dark-theme');
    saveTheme('light');
  }
});

// ==========================================
// Open editor view to create a new quiz
// ==========================================
btnCreateQuiz.addEventListener('click', () => {
  setupCreateEditor();
  showView(viewEditor);
});

// ==========================================
// Go to main page from header logo
// ==========================================
btnLogo.addEventListener('click', () => {
  showView(viewHome);
});

// ==========================================
// Go to main page from editor view
// ==========================================
btnBackHomeFromEditor.addEventListener('click', () => {
  showView(viewHome);
});

// ==========================================
// Go to main page from quiz view
// ==========================================
btnQuitQuiz.addEventListener('click', () => {
  showView(viewHome);
});

// ==========================================
// Go to main page from result view
// ==========================================
btnBackHomeFromResult.addEventListener('click', () => {
  showView(viewHome);
});

// ==========================================
// Ініціалізація модулів
// ==========================================
initHome({
  onEditQuiz: (quizToEdit) => {
    setupEditEditor(quizToEdit);
    showView(viewEditor);
  },
  onPlayQuiz: (quizToPlay) => {
    startQuiz(quizToPlay, () => showView(viewResult));
    showView(viewPlay);
  },
});

initEditor({
  onSaved: (updatedQuizzes) => {
    renderQuizzes(updatedQuizzes);
    showView(viewHome);
  },
});

initPlay({
  onRestart: () => {
    showView(viewPlay);
  },
});

// ==========================================
// Початковий запуск головної сторінки
// ==========================================
renderQuizzes(getQuizzes());
showView(viewHome);