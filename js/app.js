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