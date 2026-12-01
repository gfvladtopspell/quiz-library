'use strict';

// DOM elements
// Views constants
const viewHome = document.getElementById('view-home');
const viewEditor = document.getElementById('view-editor');
const viewPlay = document.getElementById('view-play');
const viewResult = document.getElementById('view-result');
const viewSections = document.querySelectorAll('.view-section');

// Buttons constants
const btnCreateQuiz = document.getElementById('btn-go-create');
const btnLogo = document.getElementById('logo-btn');
const btnBackHomeFromEditor = document.getElementById('btn-back-home');
const btnQuitQuiz = document.getElementById('btn-quit-quiz');
const btnBackHomeFromResult = document.getElementById('btn-result-home');

// Card local storage constants
const quizListContainer = document.getElementById('quiz-list');
const quizzesCount = document.getElementById('quizzes-count');

// Start view settings
function showView(targetView) {
  for (const selections of viewSections) {
      selections.classList.add('hidden');
    }
    targetView.classList.remove('hidden');
}
showView(viewHome);

// Theme toggle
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

// Main navigation buttons
// Open editor view
btnCreateQuiz.addEventListener('click', () => { 
    showView(viewEditor);
})

// Go to main page from other views
btnLogo.addEventListener('click', () => {
    showView(viewHome);
})

// Go to main page from editor view
btnBackHomeFromEditor.addEventListener('click', () => {
    showView(viewHome);
})

// Go to main page from quiz
btnQuitQuiz.addEventListener('click', () => {
    showView(viewHome);
})

// Go to main page from result view
btnBackHomeFromResult.addEventListener('click', () => {
    showView(viewHome);
})

// render cards

function renderQuizzes(quizzesList) { 
    quizListContainer.innerHTML = '';
    quizzesCount.textContent = quizzesList.length;

    // Перевірка наявності квізів у списку
    if (quizzesList.length === 0) { 
        quizListContainer.innerHTML = `
        <div class="empty-state">
        <p>Квізів не знайдено. Спробуй змінити запит або створи новий квіз!</p>
        </div>`;
        return;
    }

    // Створення карток квізів
    for (const quiz of quizzesList) {
    const card = document.createElement('article');
    card.className = 'quiz-card';

    // Оформлення картки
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

renderQuizzes(getQuizzes());

//Search functionality
const searchInput = document.getElementById('search-quiz-input');

searchInput.addEventListener('input', () => { 
    const query = searchInput.value.toLowerCase().trim();
    const filteredQuizzes = getQuizzes().filter((quiz) =>
        quiz.title.toLowerCase().includes(query)
    );
    renderQuizzes(filteredQuizzes);
});

//Delete quiz card
quizListContainer.addEventListener('click', (event) => { 
    // Перевірка чи клік по кнопці delete
    const clickedBtn = event.target.closest('button');
    if (!clickedBtn) return;

    const quizId = clickedBtn.dataset.id; // Беремоо id видаленого квізу

    // Видалення квізу
    if (clickedBtn.classList.contains('btn-danger')) {
        const updatedQuizzes = getQuizzes().filter((quiz) => quiz.id !== quizId);
        saveQuizzes(updatedQuizzes);
        renderQuizzes(updatedQuizzes);
    }
})