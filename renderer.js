const { ipcRenderer } = require('electron');

let emulators = [];
let games = [];
let selectedEmulator = null;
let selectedGame = null;

// DOM Elements
const emulatorsPathInput = document.getElementById('emulatorsPath');
const gamesPathInput = document.getElementById('gamesPath');
const selectEmulatorsBtn = document.getElementById('selectEmulatorsBtn');
const selectGamesBtn = document.getElementById('selectGamesBtn');
const loadBtn = document.getElementById('loadBtn');
const emulatorsList = document.getElementById('emulatorsList');
const gamesList = document.getElementById('gamesList');
const emulatorSelect = document.getElementById('emulatorSelect');
const gameSelect = document.getElementById('gameSelect');
const launchBtn = document.getElementById('launchBtn');
const contentSection = document.getElementById('contentSection');

// Select emulators folder
selectEmulatorsBtn.addEventListener('click', async () => {
  const folderPath = await ipcRenderer.invoke('select-folder');
  if (folderPath) {
    emulatorsPathInput.value = folderPath;
  }
});

// Select games folder
selectGamesBtn.addEventListener('click', async () => {
  const folderPath = await ipcRenderer.invoke('select-folder');
  if (folderPath) {
    gamesPathInput.value = folderPath;
  }
});

// Load emulators and games
loadBtn.addEventListener('click', async () => {
  const emulatorsPath = emulatorsPathInput.value;
  const gamesPath = gamesPathInput.value;

  if (!emulatorsPath || !gamesPath) {
    alert('Please select both emulators and games folders!');
    return;
  }

  // Show loading state
  loadBtn.textContent = 'Loading...';
  loadBtn.disabled = true;

  try {
    // Scan both folders
    emulators = await ipcRenderer.invoke('scan-folder', emulatorsPath);
    games = await ipcRenderer.invoke('scan-folder', gamesPath);

    // Filter common executable extensions for emulators
    // Windows: prioritize .exe files, but also allow other executables
    const executableExtensions = ['.exe', '.bat', '.cmd', '.app', '.sh', '.bin'];
    emulators = emulators.filter(emu => 
      executableExtensions.includes(emu.extension) || 
      emu.extension === '' ||
      (!emu.extension.includes('.') && emu.name.toLowerCase().includes('emulator'))
    );
    
    // Sort: .exe files first on Windows
    emulators.sort((a, b) => {
      if (a.extension === '.exe' && b.extension !== '.exe') return -1;
      if (a.extension !== '.exe' && b.extension === '.exe') return 1;
      return a.name.localeCompare(b.name);
    });

    // Display results
    displayEmulators();
    displayGames();
    populateSelects();

    // Show content section
    contentSection.style.display = 'block';
    contentSection.scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    console.error('Error loading files:', error);
    alert('Error loading files. Please check the folder paths.');
  } finally {
    loadBtn.textContent = 'Load Emulators & Games';
    loadBtn.disabled = false;
  }
});

// Display emulators
function displayEmulators() {
  emulatorsList.innerHTML = '';

  if (emulators.length === 0) {
    emulatorsList.innerHTML = '<div class="empty-state">No emulators found</div>';
    return;
  }

  emulators.forEach((emulator, index) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.index = index;
    
    card.innerHTML = `
      <h3>${emulator.name}</h3>
      <p>${formatFileSize(emulator.size)}</p>
    `;

    card.addEventListener('click', () => {
      // Remove previous selection
      document.querySelectorAll('#emulatorsList .item-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedEmulator = emulator;
      updateEmulatorSelect(emulator);
    });

    emulatorsList.appendChild(card);
  });
}

// Display games
function displayGames() {
  gamesList.innerHTML = '';

  if (games.length === 0) {
    gamesList.innerHTML = '<div class="empty-state">No games found</div>';
    return;
  }

  games.forEach((game, index) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.index = index;
    
    card.innerHTML = `
      <h3>${game.name}</h3>
      <p>${formatFileSize(game.size)}</p>
    `;

    card.addEventListener('click', () => {
      // Remove previous selection
      document.querySelectorAll('#gamesList .item-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedGame = game;
      updateGameSelect(game);
    });

    gamesList.appendChild(card);
  });
}

// Populate select dropdowns
function populateSelects() {
  emulatorSelect.innerHTML = '<option value="">Select an emulator...</option>';
  gameSelect.innerHTML = '<option value="">Select a game...</option>';

  emulators.forEach(emulator => {
    const option = document.createElement('option');
    option.value = emulator.path;
    option.textContent = emulator.name;
    emulatorSelect.appendChild(option);
  });

  games.forEach(game => {
    const option = document.createElement('option');
    option.value = game.path;
    option.textContent = game.name;
    gameSelect.appendChild(option);
  });
}

// Update emulator select when card is clicked
function updateEmulatorSelect(emulator) {
  emulatorSelect.value = emulator.path;
}

// Update game select when card is clicked
function updateGameSelect(game) {
  gameSelect.value = game.path;
}

// Handle select changes
emulatorSelect.addEventListener('change', (e) => {
  const path = e.target.value;
  selectedEmulator = emulators.find(emu => emu.path === path);
  
  // Update card selection
  document.querySelectorAll('#emulatorsList .item-card').forEach(c => {
    c.classList.remove('selected');
    if (c.dataset.index == emulators.indexOf(selectedEmulator)) {
      c.classList.add('selected');
    }
  });
});

gameSelect.addEventListener('change', (e) => {
  const path = e.target.value;
  selectedGame = games.find(game => game.path === path);
  
  // Update card selection
  document.querySelectorAll('#gamesList .item-card').forEach(c => {
    c.classList.remove('selected');
    if (c.dataset.index == games.indexOf(selectedGame)) {
      c.classList.add('selected');
    }
  });
});

// Launch game
launchBtn.addEventListener('click', async () => {
  const emulatorPath = emulatorSelect.value;
  const gamePath = gameSelect.value;

  if (!emulatorPath || !gamePath) {
    alert('Please select both an emulator and a game!');
    return;
  }

  launchBtn.textContent = 'Launching...';
  launchBtn.disabled = true;

  try {
    const result = await ipcRenderer.invoke('launch-game', emulatorPath, gamePath);
    
    if (result.success) {
      alert('Game launched successfully!');
    } else {
      alert(`Error launching game: ${result.error}`);
    }
  } catch (error) {
    console.error('Error launching game:', error);
    alert('Error launching game. Please check if the emulator and game paths are correct.');
  } finally {
    launchBtn.textContent = 'Launch Game';
    launchBtn.disabled = false;
  }
});

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

