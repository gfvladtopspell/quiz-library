'use strict';

import { saveHistoryItem } from './storage.js';

// ==========================================
// Play quiz constants from DOM
// ==========================================
const playQuizTitle = document.getElementById('play-quiz-title');
const playProgressText = document.getElementById('play-progress-text');
const playProgressFill = document.getElementById('play-progress-fill');
const playQuestionText = document.getElementById('play-question-text');
const playOptionsContainer = document.getElementById('play-options-container');
const btnNextQuestion = document.getElementById('btn-next-question');
const btnRestartQuiz = document.getElementById('btn-restart-quiz');
const resultQuizName = document.getElementById('result-quiz-name');
const resultScore = document.getElementById('result-score');
const resultReviewList = document.getElementById('result-review-list');

let currentQuiz = null;
let currentQuestionIndex = 0;
let selectedOptionIndex = null;
let score = 0;
let userAnswers = [];
let onQuizFinish = null;

// ==========================================
// Quiz start
// ==========================================
export function startQuiz(quiz, onFinish) {
  currentQuiz = quiz;
  currentQuestionIndex = 0;
  selectedOptionIndex = null;
  score = 0;
  userAnswers = [];
  if (onFinish) {
    onQuizFinish = onFinish;
  }

  playQuizTitle.textContent = quiz.title;
  renderCurrentQuestion();
}

// ==========================================
// Відмальовування поточного питання
// ==========================================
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

// ==========================================
// Відмальовування розбору відповідей
// ==========================================
function renderResultReview() {
  resultReviewList.innerHTML = '';

  for (const answer of userAnswers) {
    const reviewItem = document.createElement('div');
    reviewItem.className = `review-item ${answer.isCorrect ? 'is-correct' : 'is-wrong'}`;

    reviewItem.innerHTML = `
      <p class="review-question">${answer.questionText}</p>
      <span class="review-label">Ваша відповідь:</span>
      <div class="review-answer-value">${answer.userAnswerText}</div>
      ${
        !answer.isCorrect
          ? `
        <span class="review-label">Правильна відповідь:</span>
        <div class="review-correct-value">${answer.correctAnswerText}</div>
      `
          : ''
      }
    `;

    resultReviewList.appendChild(reviewItem);
  }
}

// ==========================================
// Показ результату квізу
// ==========================================
function showQuizResult() {
  const totalQuestions = currentQuiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  const completedAt = new Date().toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  resultQuizName.textContent = currentQuiz.title;
  resultScore.textContent = `${score} / ${totalQuestions}`;
  renderResultReview();

  // ==========================================
  // Зберігаємо проходження в історію localStorage
  // ==========================================
  saveHistoryItem({
    id: 'history-' + Date.now(),
    quizTitle: currentQuiz.title,
    score: score,
    total: totalQuestions,
    percentage: percentage,
    date: completedAt,
  });

  if (onQuizFinish) {
    onQuizFinish();
  }
}

// ==========================================
// Ініціалізація кнопок проходження та перезапуску
// ==========================================
export function initPlay({ onRestart }) {
  btnNextQuestion.addEventListener('click', () => {
    // ==========================================
    // Не пускаємо далі, якщо користувач не обрав жодного варіанта
    // ==========================================
    if (selectedOptionIndex === null) return;

    const currentQuestion = currentQuiz.questions[currentQuestionIndex];
    const isCorrect = selectedOptionIndex === currentQuestion.correctIndex;

    if (isCorrect) {
      score++;
    }

    // ==========================================
    // Зберігаємо дані відповіді для розбору відповідей
    // ==========================================
    userAnswers.push({
      questionText: currentQuestion.text,
      userAnswerText: currentQuestion.options[selectedOptionIndex],
      correctAnswerText: currentQuestion.options[currentQuestion.correctIndex],
      isCorrect: isCorrect,
    });

    currentQuestionIndex++;

    if (currentQuestionIndex < currentQuiz.questions.length) {
      renderCurrentQuestion();
    } else {
      showQuizResult();
    }
  });

  btnRestartQuiz.addEventListener('click', () => {
    if (currentQuiz) {
      startQuiz(currentQuiz);
      onRestart();
    }
  });
}