'use strict';

// ==========================================
// Ключі
// ==========================================
const QUIZZES_KEY = 'quizlibrary_quizzes';
const THEME_KEY = 'quizlibrary_theme';
const HISTORY_KEY = 'quizlibrary_history';

// ==========================================
// Стартовий квіз
// ==========================================
const START_QUIZ = {
  id: 'demo-1',
  isDemo: true,
  title: 'Наскільки добре знаєш My Little Pony',
  description: 'Перевір свої знання про поні із My Little Pony',
  image: './assets/images/card-image.png',
  questions: [
    {
      text: 'Скільки головних поні в My Little Pony було на початку?',
      options: ['3', '4', '5', '6'],
      correctIndex: 2
    },
    {
      text: 'Як звати блакитну поні із веселкою?',
      options: ['Twilight Sparkle', 'Rainbow Dash', 'Fluttershy', 'Rarity'],
      correctIndex: 1
    },
    {
      text: 'Коли у світ вийшов My Little Pony?',
      options: ['1983', '1984', '1992', '2006'],
      correctIndex: 1
    }
  ]
};

// ==========================================
// Збереження масиву квізів до localstorage
// ==========================================
export function saveQuizzes(quizzesArray) {
  const jsonString = JSON.stringify(quizzesArray);
  localStorage.setItem(QUIZZES_KEY, jsonString);
}

// ==========================================
// Отримання списку квізів із localstorage
// ==========================================
export function getQuizzes() {
  const raw = localStorage.getItem(QUIZZES_KEY);

  if (!raw) {
    saveQuizzes([START_QUIZ]);
    return [START_QUIZ];
  }

  return JSON.parse(raw);
}

// ==========================================
// Збереження теми до localstorage
// ==========================================
export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

// ==========================================
// Отримання теми із localstorage
// ==========================================
export function getSavedTheme() {
  return localStorage.getItem(THEME_KEY) || 'light';
}

// ==========================================
// Отримання історії проходжень із localStorage
// ==========================================
export function getHistory() {
  const raw = localStorage.getItem(HISTORY_KEY);
  return raw ? JSON.parse(raw) : [];
}

// ==========================================
// Збереження нового запису в історію проходжень
// ==========================================
export function saveHistoryItem(historyItem) {
  const currentHistory = getHistory();
  currentHistory.unshift(historyItem);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(currentHistory));
}

// ==========================================
// Очищення історії проходжень
// ==========================================
export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}