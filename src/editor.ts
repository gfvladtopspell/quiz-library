import { Quiz, Question } from './types';
import { getQuizzes, saveQuizzes } from './storage';
import { escapeHTML } from './utils';

// ==========================================
// Constants for quiz editor
// ==========================================
const editorHeading = document.getElementById('editor-heading') as HTMLElement;
const quizEditorForm = document.getElementById('quiz-editor-form') as HTMLFormElement;
const quizTitleInput = document.getElementById('quiz-title-input') as HTMLInputElement;
const quizDescInput = document.getElementById('quiz-desc-input') as HTMLTextAreaElement;
const quizImageInput = document.getElementById('quiz-image-input') as HTMLInputElement;
const questionsContainer = document.getElementById('questions-container') as HTMLElement;
const btnAddQuestion = document.getElementById('btn-add-question') as HTMLButtonElement;

let editingQuizId: string | null = null;

interface EditorCallbacks {
  onSaved: (quizzes: Quiz[]) => void;
}

// ==========================================
// Функція створення одного блоку питання в DOM
// ==========================================
function addQuestionBlock(questionData: Question | null = null): void {
  const questionIndex = questionsContainer.children.length;
  const questionBlock = document.createElement('div');
  questionBlock.className = 'panel-box question-block';

  const questionText = questionData ? escapeHTML(questionData.text) : '';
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
          <input type="text" class="option-text-input" placeholder="Варіант ${optIdx + 1}" value="${escapeHTML(options[optIdx] || '')}" required>
        </div>
      `).join('')}
    </div>
  `;

  questionsContainer.appendChild(questionBlock);
}

// ==========================================
// Відкриття редактора для створення нового квізу
// ==========================================
export function setupCreateEditor(): void {
  editingQuizId = null;
  quizEditorForm.reset();
  questionsContainer.innerHTML = '';
  editorHeading.textContent = 'Створити новий квіз';
  addQuestionBlock();
}

// ==========================================
// Відкриття редактора для редагування квізу
// ==========================================
export function setupEditEditor(quizToEdit: Quiz): void {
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
export function initEditor({ onSaved }: EditorCallbacks): void {
  // ==========================================
  // Add new question block
  // ==========================================
  btnAddQuestion.addEventListener('click', () => {
    addQuestionBlock();
  });

  // ==========================================
  // Delete question block
  // ==========================================
  questionsContainer.addEventListener('click', (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const removeBtn = target?.closest('.btn-remove-question');
    if (!removeBtn) return;

    // ==========================================
    // Залишаємо мінімум 1 питання
    // ==========================================
    if (questionsContainer.children.length > 1) {
      removeBtn.closest('.question-block')?.remove();

      // ==========================================
      // Оновлюємо номери питань, якщо було видалено не по порядку
      // ==========================================
      Array.from(questionsContainer.children).forEach((block, idx) => {
        const numberEl = block.querySelector('.question-number');
        if (numberEl) {
          numberEl.textContent = `Питання #${idx + 1}`;
        }
      });
    }
  });

  // ==========================================
  // Save quiz to localStorage
  // ==========================================
  quizEditorForm.addEventListener('submit', (event: SubmitEvent) => {
    // ==========================================
    // Зупиняємо перезавантаження сторінки браузером
    // ==========================================
    event.preventDefault();

    const title = quizTitleInput.value.trim();
    if (!title) return;

    // ==========================================
    // Збираємо питання та варіанти відповідей з усіх блоків у конструкторі
    // ==========================================
    const questions: Question[] = [];
    const questionBlocks = questionsContainer.querySelectorAll('.question-block');

    for (const block of questionBlocks) {
      const questionInput = block.querySelector('.question-text-input') as HTMLInputElement;
      const questionText = questionInput.value.trim();
      const optionRows = block.querySelectorAll('.option-edit-row');

      const options: string[] = [];
      let correctIndex = 0;

      optionRows.forEach((row, index) => {
        const optionInput = row.querySelector('.option-text-input') as HTMLInputElement;
        const radioInput = row.querySelector('input[type="radio"]') as HTMLInputElement;
        const optionText = optionInput.value.trim();
        const isChecked = radioInput.checked;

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
    const quizData: Quiz = {
      id: editingQuizId ? editingQuizId : 'quiz-' + Date.now(),
      title: title,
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