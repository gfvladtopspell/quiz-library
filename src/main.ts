import './style.css';
import { getQuizzes, saveTheme, getSavedTheme } from './storage';
import { renderQuizzes, initHome } from './home';
import { setupCreateEditor, setupEditEditor, initEditor } from './editor';
import { startQuiz, initPlay } from './play';
import { navigateTo, initRouter } from './router';
import { renderHistory, initHistory } from './history';

// ==========================================
// Views constants from DOM
// ==========================================
const viewHome = document.getElementById('view-home') as HTMLElement;
const viewEditor = document.getElementById('view-editor') as HTMLElement;
const viewPlay = document.getElementById('view-play') as HTMLElement;
const viewResult = document.getElementById('view-result') as HTMLElement;
const viewSections = document.querySelectorAll('.view-section');
const viewHistory = document.getElementById('view-history') as HTMLElement;

// ==========================================
// Buttons constants from DOM
// ==========================================
const btnCreateQuiz = document.getElementById('btn-go-create') as HTMLButtonElement;
const btnLogo = document.getElementById('logo-btn') as HTMLElement;
const btnBackHomeFromEditor = document.getElementById('btn-back-home') as HTMLButtonElement;
const btnQuitQuiz = document.getElementById('btn-quit-quiz') as HTMLButtonElement;
const btnBackHomeFromResult = document.getElementById('btn-result-home') as HTMLButtonElement;
const btnHistory = document.getElementById('btn-go-history') as HTMLButtonElement;
const btnBackHomeFromHistory = document.getElementById('btn-history-home') as HTMLButtonElement;

let isResultReady = false;

// ==========================================
// View switching
// ==========================================
function showView(targetView: HTMLElement): void {
  for (const selections of viewSections) {
    selections.classList.add('hidden');
  }
  targetView.classList.remove('hidden');
}

// ==========================================
// Theme toggle
// ==========================================
const themeToggle = document.getElementById('theme-toggle') as HTMLInputElement;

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
// Navigation buttons events
// ==========================================
btnCreateQuiz.addEventListener('click', () => {
  navigateTo('#/create');
});

btnHistory.addEventListener('click', () => {
  navigateTo('#/history');
});

btnLogo.addEventListener('click', () => {
  navigateTo('#/');
});

btnBackHomeFromEditor.addEventListener('click', () => {
  navigateTo('#/');
});

btnQuitQuiz.addEventListener('click', () => {
  navigateTo('#/');
});

btnBackHomeFromResult.addEventListener('click', () => {
  navigateTo('#/');
});

btnBackHomeFromHistory.addEventListener('click', () => {
  navigateTo('#/');
});

// ==========================================
// Ініціалізація модулів
// ==========================================
initHome({
  onEditQuiz: (quizToEdit) => {
    navigateTo(`#/edit?id=${quizToEdit.id}`);
  },
  onPlayQuiz: (quizToPlay) => {
    navigateTo(`#/play?id=${quizToPlay.id}`);
  },
});

initEditor({
  onSaved: () => {
    navigateTo('#/');
  },
});

initPlay({
  onRestart: () => {
    showView(viewPlay);
  },
});

initHistory();

// ==========================================
// Налаштування SPA
// ==========================================
initRouter(({ route, quizId }) => {
  if (route === '#/create') {
    setupCreateEditor();
    showView(viewEditor);
    return;
  }

  if (route === '#/edit' && quizId) {
    const quizToEdit = getQuizzes().find((quiz) => quiz.id === quizId);
    if (!quizToEdit) {
      navigateTo('#/');
      return;
    }

    setupEditEditor(quizToEdit);
    showView(viewEditor);
    return;
  }

  if (route === '#/play' && quizId) {
    const quizToPlay = getQuizzes().find((quiz) => quiz.id === quizId);
    if (!quizToPlay) {
      navigateTo('#/');
      return;
    }

    isResultReady = false;
    startQuiz(quizToPlay, () => {
      isResultReady = true;
      navigateTo('#/result');
    });
    showView(viewPlay);
    return;
  }

  if (route === '#/result' && isResultReady) {
    showView(viewResult);
    return;
  }

  if (route === '#/history') {
    renderHistory();
    showView(viewHistory);
    return;
  }

  renderQuizzes(getQuizzes());
  showView(viewHome);
});