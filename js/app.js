'use strict';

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
// Home view elements constants
// ==========================================
const quizListContainer = document.getElementById('quiz-list');
const quizzesCount = document.getElementById('quizzes-count');

// ==========================================
// View switching and initial view setup
// ==========================================
function showView(targetView) {
  for (const selections of viewSections) {
      selections.classList.add('hidden');
    }
    targetView.classList.remove('hidden');
}
showView(viewHome);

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
  editingQuizId = null;
  quizEditorForm.reset();
  questionsContainer.innerHTML = '';
  editorHeading.textContent = 'Створити новий квіз';
  addQuestionBlock();
  showView(viewEditor);
});

// ==========================================
// Go to main page from header logo
// ==========================================
btnLogo.addEventListener('click', () => {
    showView(viewHome);
})
// ==========================================
// Go to main page from editor view
// ==========================================
btnBackHomeFromEditor.addEventListener('click', () => {
    showView(viewHome);
})

// ==========================================
// Go to main page from quiz view
// ==========================================
btnQuitQuiz.addEventListener('click', () => {
    showView(viewHome);
})

// ==========================================
// Go to main page from result view
// ==========================================
btnBackHomeFromResult.addEventListener('click', () => {
    showView(viewHome);
})

// ==========================================
// Rendering quiz cards
// ==========================================
function renderQuizzes(quizzesList) { 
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

renderQuizzes(getQuizzes());

// ==========================================
// Search functionality
// ==========================================
const searchInput = document.getElementById('search-quiz-input');

searchInput.addEventListener('input', () => { 
    const query = searchInput.value.toLowerCase().trim();
    const filteredQuizzes = getQuizzes().filter((quiz) =>
        quiz.title.toLowerCase().includes(query)
    );
    renderQuizzes(filteredQuizzes);
});

// ==========================================
// Quiz card actions (play, edit, delete)
// ==========================================
quizListContainer.addEventListener('click', (event) => {
  // ==========================================
  // Перевірка, чи був клік по кнопці всередині картки
  // ==========================================
    const clickedBtn = event.target.closest('button');
    if (!clickedBtn) return;

    const quizId = clickedBtn.dataset.id; // Беремо id обраного квізу

  // ==========================================
  // Видалення квізу
  // ==========================================
    if (clickedBtn.classList.contains('btn-danger')) {
        const updatedQuizzes = getQuizzes().filter((quiz) => quiz.id !== quizId);
        saveQuizzes(updatedQuizzes);
        renderQuizzes(updatedQuizzes);
    }

  // ==========================================
  // Редагування квізу
  // ==========================================
    if (clickedBtn.classList.contains('btn-edit')) {
        const quizToEdit = getQuizzes().find((quiz) => quiz.id === quizId);
        if (!quizToEdit) return;

        editingQuizId = quizToEdit.id;
        editorHeading.textContent = 'Редагувати квіз';

        quizTitleInput.value = quizToEdit.title;
        quizDescInput.value = quizToEdit.description;
        quizImageInput.value = quizToEdit.image;

        questionsContainer.innerHTML = '';
        for (const question of quizToEdit.questions) {
          addQuestionBlock(question);
        }

        showView(viewEditor);
    }

  // ==========================================
  // Проходження квізу
  // ==========================================
    if (clickedBtn.classList.contains('btn-play')) {
        const quizToPlay = getQuizzes().find((quiz) => quiz.id === quizId);
        if (!quizToPlay) return;

        startQuiz(quizToPlay);
    }

});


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
  // Зберігаємо в localStorage, перемальовуємо картки та повертаємося на головну
  // ==========================================
    saveQuizzes(currentQuizzes);
    renderQuizzes(currentQuizzes);
    showView(viewHome);
});

// ==========================================
// Play quiz
// ==========================================
const playQuizTitle = document.getElementById('play-quiz-title');
const playProgressText = document.getElementById('play-progress-text');
const playProgressFill = document.getElementById('play-progress-fill');
const playQuestionText = document.getElementById('play-question-text');
const playOptionsContainer = document.getElementById('play-options-container');
const btnNextQuestion = document.getElementById('btn-next-question');
const btnRestartQuiz = document.getElementById('btn-restart-quiz');

let currentQuiz = null;
let currentQuestionIndex = 0;
let selectedOptionIndex = null;
let score = 0;

function startQuiz(quiz) {
  currentQuiz = quiz;
  currentQuestionIndex = 0;
  selectedOptionIndex = null;
  score = 0;

  playQuizTitle.textContent = quiz.title;
  showView(viewPlay);
  renderCurrentQuestion();
}

function renderCurrentQuestion() {
  const question = currentQuiz.questions[currentQuestionIndex];
  const totalQuestions = currentQuiz.questions.length;
  selectedOptionIndex = null;

  // ==========================================
  // Оновлюємо текст та смужку прогресу
  // ==========================================
  playProgressText.textContent = `Питання ${currentQuestionIndex + 1} з ${totalQuestions}`;
  const progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  playProgressFill.style.width = `${progressPercent}%`;

  // ==========================================
  // Текст питання та текст кнопки далі
  // ==========================================
  playQuestionText.textContent = question.text;
  btnNextQuestion.textContent =
    currentQuestionIndex === totalQuestions - 1
      ? 'Завершити квіз ✓'
      : 'Наступне питання →';

  // ==========================================
  // Відмальовуємо варіанти відповідей
  // ==========================================
  playOptionsContainer.innerHTML = '';

  question.options.forEach((optionText, index) => {
    const optionBtn = document.createElement('button');
    optionBtn.type = 'button';
    optionBtn.className = 'btn option-btn';
    optionBtn.textContent = optionText;

    optionBtn.addEventListener('click', () => {
      // ==========================================
      // Знімаємо виділення з інших кнопок і підсвічуємо обрану
      // ==========================================
      const allOptions = playOptionsContainer.querySelectorAll('.option-btn');
      allOptions.forEach((btn) => btn.classList.remove('selected'));
      optionBtn.classList.add('selected');

      selectedOptionIndex = index;
    });

    playOptionsContainer.appendChild(optionBtn);
  });
}

btnNextQuestion.addEventListener('click', () => {
  // ==========================================
  // Не пускаємо далі, якщо користувач не обрав жодного варіанта
  // ==========================================
  if (selectedOptionIndex === null) return;

  const currentQuestion = currentQuiz.questions[currentQuestionIndex];
  if (selectedOptionIndex === currentQuestion.correctIndex) {
    score++;
  }

  currentQuestionIndex++;

  if (currentQuestionIndex < currentQuiz.questions.length) {
    renderCurrentQuestion();
  } else {
    showQuizResult();
  }
});

function showQuizResult() {
  document.getElementById('result-quiz-name').textContent = currentQuiz.title;
  document.getElementById('result-score').textContent = `${score} / ${currentQuiz.questions.length}`;
  showView(viewResult);
}

btnRestartQuiz.addEventListener('click', () => {
  if (currentQuiz) {
    startQuiz(currentQuiz);
  }
});