import { Quiz, HistoryItem } from './types';

// ==========================================
// Ключі
// ==========================================
const QUIZZES_KEY = 'quizlibrary_quizzes';
const THEME_KEY = 'quizlibrary_theme';
const HISTORY_KEY = 'quizlibrary_history';

export type ThemeMode = 'light' | 'dark';

// ==========================================
// Стартовий квіз
// ==========================================
const START_QUIZ: Quiz = {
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
export function saveQuizzes(quizzesArray: Quiz[]): void {
  const jsonString = JSON.stringify(quizzesArray);
  localStorage.setItem(QUIZZES_KEY, jsonString);
}

// ==========================================
// Отримання списку квізів із localstorage
// ==========================================
export function getQuizzes(): Quiz[] {
  const raw = localStorage.getItem(QUIZZES_KEY);

  if (!raw) {
    saveQuizzes([START_QUIZ]);
    return [START_QUIZ];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Quiz[];
    }
  } catch {
    // Якщо в localStorage потрапили пошкоджені дані, відновлюємо стартовий квіз
  }

  saveQuizzes([START_QUIZ]);
  return [START_QUIZ];
}

// ==========================================
// Збереження теми до localstorage
// ==========================================
export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}

// ==========================================
// Отримання теми із localstorage
// ==========================================
export function getSavedTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

// ==========================================
// Отримання історії проходжень із localStorage
// ==========================================
export function getHistory(): HistoryItem[] {
  const raw = localStorage.getItem(HISTORY_KEY);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

// ==========================================
// Збереження нового запису в історію проходжень
// ==========================================
export function saveHistoryItem(historyItem: HistoryItem): void {
  const currentHistory = getHistory();
  currentHistory.unshift(historyItem);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(currentHistory));
}

// ==========================================
// Очищення історії проходжень
// ==========================================
export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}