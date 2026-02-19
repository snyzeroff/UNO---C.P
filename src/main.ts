// main.ts - UNO Card Customizer Application
import './style.css';
import { generateDeck, renderCard } from './cards';
import type { UnoCard } from './cards';
import { exportPDF } from './pdf-export';

// State
let deck: UnoCard[] = generateDeck();
let activeFilter: string = 'all';
let activeCardId: string | null = null; // for click-to-upload

// DOM References
const grid = document.getElementById('cards-grid')!;
const colorTabs = document.getElementById('color-tabs')!;
const backTextInput = document.getElementById('back-text') as HTMLInputElement;
const exportBtn = document.getElementById('export-btn')!;
const autofillBtn = document.getElementById('autofill-btn')!;
const progressFill = document.getElementById('progress-fill')!;
const progressText = document.getElementById('progress-text')!;
const exportOverlay = document.getElementById('export-overlay')!;
const globalDropHint = document.getElementById('global-drop-hint')!;

// Hidden file input
const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = 'image/*';
fileInput.id = 'photo-input';
fileInput.multiple = true;
document.body.appendChild(fileInput);

// ===== Initialize =====
function init() {
  createFloatingHearts();
  renderCards();
  setupTabs();
  setupExport();
  setupAutofill();
  setupGlobalDragDrop();
  setupFileInput();
  updateProgress();
}

// ===== Floating Hearts Background =====
function createFloatingHearts() {
  const container = document.getElementById('hearts-bg')!;
  const hearts = ['♥', '♡', '❤', '💕', '💗'];
  for (let i = 0; i < 20; i++) {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    heart.style.left = Math.random() * 100 + '%';
    heart.style.fontSize = (14 + Math.random() * 24) + 'px';
    heart.style.animationDuration = (12 + Math.random() * 20) + 's';
    heart.style.animationDelay = (Math.random() * 15) + 's';
    container.appendChild(heart);
  }
}

// ===== Card Rendering =====
function renderCards() {
  grid.innerHTML = '';

  const filteredDeck = activeFilter === 'all'
    ? deck
    : activeFilter === 'wild'
      ? deck.filter(c => c.color === 'wild')
      : deck.filter(c => c.color === activeFilter);

  for (const card of filteredDeck) {
    const container = document.createElement('div');
    container.className = `card-container ${card.photoDataUrl ? 'has-photo' : ''}`;
    container.dataset.cardId = card.id;
    container.dataset.color = card.color;

    // Glow
    const glow = document.createElement('div');
    glow.className = 'card-glow';
    container.appendChild(glow);

    // SVG wrap
    const svgWrap = document.createElement('div');
    svgWrap.className = 'card-svg-wrap';
    svgWrap.innerHTML = renderCard(card);
    container.appendChild(svgWrap);

    // Remove photo button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-photo';
    removeBtn.innerHTML = '✕';
    removeBtn.title = 'Supprimer la photo';
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removePhoto(card.id);
    });
    container.appendChild(removeBtn);

    // Photo hint
    const hint = document.createElement('div');
    hint.className = 'photo-hint';
    hint.innerHTML = `<span class="photo-hint-text">${card.photoDataUrl ? 'Photo ajoutée' : 'Cliquer ou glisser'}</span>`;
    container.appendChild(hint);

    // Click to upload
    container.addEventListener('click', () => {
      activeCardId = card.id;
      fileInput.click();
    });

    // Drag & drop on individual card
    container.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      container.classList.add('drag-over');
    });

    container.addEventListener('dragleave', (e) => {
      e.preventDefault();
      container.classList.remove('drag-over');
    });

    container.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      container.classList.remove('drag-over');
      globalDropHint.classList.add('hidden');

      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        if (files.length === 1) {
          handlePhotoUpload(card.id, files[0]);
        } else {
          handleMultiplePhotos(files);
        }
      }
    });

    grid.appendChild(container);
  }
}

// ===== Photo Handling =====
function handlePhotoUpload(cardId: string, file: File) {
  if (!file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target?.result as string;
    setCardPhoto(cardId, dataUrl);
  };
  reader.readAsDataURL(file);
}

function setCardPhoto(cardId: string, dataUrl: string) {
  const card = deck.find(c => c.id === cardId);
  if (!card) return;

  card.photoDataUrl = dataUrl;
  updateCardElement(cardId);
  updateProgress();
}

function removePhoto(cardId: string) {
  const card = deck.find(c => c.id === cardId);
  if (!card) return;

  card.photoDataUrl = undefined;
  updateCardElement(cardId);
  updateProgress();
}

function updateCardElement(cardId: string) {
  const card = deck.find(c => c.id === cardId);
  if (!card) return;

  const container = grid.querySelector(`[data-card-id="${cardId}"]`) as HTMLElement;
  if (!container) return;

  // Update SVG
  const svgWrap = container.querySelector('.card-svg-wrap')!;
  svgWrap.innerHTML = renderCard(card);

  // Update classes
  container.classList.toggle('has-photo', !!card.photoDataUrl);

  // Update hint
  const hint = container.querySelector('.photo-hint-text')!;
  hint.textContent = card.photoDataUrl ? 'Photo ajoutée' : 'Cliquer ou glisser';
}

function updateProgress() {
  const total = deck.length;
  const withPhoto = deck.filter(c => c.photoDataUrl).length;
  const pct = (withPhoto / total) * 100;

  progressFill.style.width = `${pct}%`;
  progressText.textContent = `${withPhoto} / ${total} photos ajoutées`;
}

// ===== Tabs =====
function setupTabs() {
  colorTabs.addEventListener('click', (e) => {
    const tab = (e.target as HTMLElement).closest('.tab') as HTMLElement;
    if (!tab) return;

    colorTabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    activeFilter = tab.dataset.color || 'all';
    renderCards();
  });
}

// ===== File Input =====
function setupFileInput() {
  fileInput.addEventListener('change', () => {
    if (!fileInput.files || fileInput.files.length === 0) return;

    if (activeCardId) {
      // Single card upload
      handlePhotoUpload(activeCardId, fileInput.files[0]);
      activeCardId = null;
    } else {
      // Autofill / Multiple upload
      handleMultiplePhotos(fileInput.files);
    }
    fileInput.value = '';
  });
}

function handleMultiplePhotos(files: FileList) {
  let fileIndex = 0;
  // Sort cards to fill: first the visible ones (filtered), then the rest?
  // Or just fill the deck sequentially? User said "drag and drop sur les cartes que l'on peut".
  // Let's till empty cards sequentially in the current deck order.

  for (const card of deck) {
    if (fileIndex >= files.length) break;

    // Skip if card already has a photo
    if (card.photoDataUrl) continue;

    const file = files[fileIndex];
    if (file.type.startsWith('image/')) {
      handlePhotoUpload(card.id, file);
      fileIndex++;
    }
  }
}

// ===== Autofill =====
function setupAutofill() {
  autofillBtn.addEventListener('click', () => {
    activeCardId = null; // Ensure we are in autofill mode
    fileInput.click();
  });
}

// ===== Global Drag & Drop =====
function setupGlobalDragDrop() {
  let dragCounter = 0;

  document.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragCounter++;
    if (dragCounter === 1) {
      globalDropHint.classList.remove('hidden');
    }
  });

  document.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dragCounter--;
    if (dragCounter === 0) {
      globalDropHint.classList.add('hidden');
    }
  });

  document.addEventListener('dragover', (e) => {
    e.preventDefault();
  });

  document.addEventListener('drop', (e) => {
    e.preventDefault();
    dragCounter = 0;
    globalDropHint.classList.add('hidden');

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      handleMultiplePhotos(files);
    }
  });
}

// ===== Export =====
function setupExport() {
  exportBtn.addEventListener('click', async () => {
    exportOverlay.classList.remove('hidden');
    try {
      const backText = backTextInput.value.trim() || 'UNO';
      await exportPDF(deck, backText);
    } catch (e) {
      console.error('Export error:', e);
      alert('Erreur lors de l\'export. Veuillez réessayer.');
    } finally {
      exportOverlay.classList.add('hidden');
    }
  });
}

// Start the app
init();
