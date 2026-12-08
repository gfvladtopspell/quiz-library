import { Quiz, UserAnswer } from './types';
import { saveHistoryItem } from './storage';
import { escapeHTML } from './utils';

// ==========================================
// Play quiz constants from DOM
// ==========================================
const playQuizTitle = document.getElementById('play-quiz-title') as HTMLElement;
const playProgressText = document.getElementById('play-progress-text') as HTMLElement;
const playProgressFill = document.getElementById('play-progress-fill') as HTMLElement;
const playQuestionText = document.getElementById('play-question-text') as HTMLElement;
const playOptionsContainer = document.getElementById('play-options-container') as HTMLElement;
const btnNextQuestion = document.getElementById('btn-next-question') as HTMLButtonElement;
const btnRestartQuiz = document.getElementById('btn-restart-quiz') as HTMLButtonElement;
const resultQuizName = document.getElementById('result-quiz-name') as HTMLElement;
const resultScore = document.getElementById('result-score') as HTMLElement;
const resultReviewList = document.getElementById('result-review-list') as HTMLElement;

let currentQuiz: Quiz | null = null;
let currentQuestionIndex = 0;
let selectedOptionIndex: number | null = null;
let score = 0;
let userAnswers: UserAnswer[] = [];
let onQuizFinish: (() => void) | null = null;

interface PlayCallbacks {
  onRestart: () => void;
}

// ==========================================
// Quiz start
// ==========================================
export function startQuiz(quiz: Quiz, onFinish?: () => void): void {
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
function renderCurrentQuestion(): void {
  if (!currentQuiz) return;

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
function renderResultReview(): void {
  resultReviewList.innerHTML = '';

  for (const answer of userAnswers) {
    const reviewItem = document.createElement('div');
    reviewItem.className = `review-item ${answer.isCorrect ? 'is-correct' : 'is-wrong'}`;

    const safeQuestion = escapeHTML(answer.questionText);
    const safeUserAnswer = escapeHTML(answer.userAnswerText);
    const safeCorrectAnswer = escapeHTML(answer.correctAnswerText);

    reviewItem.innerHTML = `
      <p class="review-question">${safeQuestion}</p>
      <span class="review-label">Ваша відповідь:</span>
      <div class="review-answer-value">${safeUserAnswer}</div>
      ${
        !answer.isCorrect
          ? `
        <span class="review-label">Правильна відповідь:</span>
        <div class="review-correct-value">${safeCorrectAnswer}</div>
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
function showQuizResult(): void {
  if (!currentQuiz) return;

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
export function initPlay({ onRestart }: PlayCallbacks): void {
  btnNextQuestion.addEventListener('click', () => {
    // ==========================================
    // Не пускаємо далі, якщо користувач не обрав жодного варіанта
    // ==========================================
    if (selectedOptionIndex === null || !currentQuiz) return;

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